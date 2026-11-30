import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { RefreshTokenRevokedReason, UserStatus, type User } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { AppConfig } from '../../../config/config.module';
import { activity } from '../../../shared/logging/activity';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PasswordHasher } from '../domain/password-hasher.port';
import { TokenService } from './token.service';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  /** False for an account that has only used Google (it can set one via reset). */
  hasPassword: boolean;
  /**
   * A list for compatibility with the guards copied from JSMF (`@Roles(...)`).
   * WelcomeMe has one role per user, so this always has exactly one entry.
   */
  roles: string[];
}

/**
 * Emails listed in ADMIN_EMAILS, set once at boot by AuthService. Kept at
 * module level so every path that builds a user (password, Google, refresh,
 * the per-request guard) applies it the same way without each needing config.
 */
let configuredAdmins: ReadonlySet<string> = new Set();

export function configureAdminEmails(emails: readonly string[]): void {
  configuredAdmins = new Set(emails.map((email) => email.toLowerCase()));
}

/**
 * The one place a user row becomes the shape every client sees. An account
 * whose email is in ADMIN_EMAILS is an ADMIN whatever its stored role, so the
 * admin list lives in configuration, not in a hand-edited row.
 */
export function toAuthenticatedUser(
  user: Pick<User, 'id' | 'email' | 'name' | 'avatarUrl' | 'role' | 'passwordHash'>,
): AuthenticatedUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    hasPassword: user.passwordHash !== null,
    roles: [configuredAdmins.has(user.email.toLowerCase()) ? 'ADMIN' : user.role],
  };
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
}

export interface RequestContext {
  ip?: string;
  userAgent?: string;
}

/**
 * Password login, sessions, and token rotation — JSMF's AuthService.
 * Signup and password reset live in AccountRecoveryService; Google in OAuthService.
 */
@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  /**
   * A real hash of a value nobody knows. Logins for an unknown email are
   * verified against it so they cost the same time as real ones — otherwise
   * response latency reveals which addresses have accounts.
   */
  private dummyHash = '';

  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
    private readonly config: AppConfig,
  ) {}

  async onModuleInit(): Promise<void> {
    configureAdminEmails(this.config.get('ADMIN_EMAILS'));
    this.dummyHash = await this.hasher.hash(randomUUID());
  }

  async login(
    input: { email: string; password: string },
    context: RequestContext,
  ): Promise<{ user: AuthenticatedUser; tokens: SessionTokens }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Verify a hash even when there is no user, so "unknown email" and "wrong
    // password" take indistinguishable time.
    const passwordMatches = await this.hasher.verify(user?.passwordHash ?? this.dummyHash, input.password);

    if (!user || !user.passwordHash || !passwordMatches) {
      activity(
        this.logger,
        'auth.login_failed',
        {
          method: 'password',
          userId: user?.id,
          reason: !user ? 'no such account' : !user.passwordHash ? 'account has no password (Google-only)' : 'wrong password',
          ip: context.ip,
        },
        'warn',
      );
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status !== UserStatus.ACTIVE) {
      activity(this.logger, 'auth.login_failed', { method: 'password', userId: user.id, reason: 'account not active', ip: context.ip }, 'warn');
      throw new UnauthorizedException('This account is not active');
    }

    // Opportunistic rehash: the only moment the plaintext is in hand, so
    // raising Argon2 parameters later costs one rehash per user, not a migration.
    const passwordHash = this.hasher.needsRehash(user.passwordHash)
      ? await this.hasher.hash(input.password)
      : undefined;

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), ...(passwordHash ? { passwordHash } : {}) },
    });

    activity(this.logger, 'auth.login', { method: 'password', userId: user.id, ip: context.ip });

    const authenticated = toAuthenticatedUser(user);
    return { user: authenticated, tokens: await this.startSessionFor(authenticated, context) };
  }

  /**
   * Changes the password of a signed-in account. The current password is
   * required even with a valid access token: a stolen token must not be able to
   * escalate into owning the account. Every other session is revoked; the
   * caller gets a fresh pair back so this one survives.
   */
  async changePassword(
    userId: string,
    input: { currentPassword: string; newPassword: string },
    context: RequestContext,
  ): Promise<{ user: AuthenticatedUser; tokens: SessionTokens }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user || user.status !== UserStatus.ACTIVE) {
      activity(this.logger, 'auth.password_change_failed', { userId, reason: 'account not active', ip: context.ip }, 'warn');
      throw new UnauthorizedException('This account is not active');
    }
    if (!user.passwordHash) {
      activity(this.logger, 'auth.password_change_failed', { userId, reason: 'account has no password', ip: context.ip }, 'warn');
      throw new BadRequestException(
        'This account signs in with Google and has no password yet. Use "Forgot password" to set one.',
      );
    }
    if (!(await this.hasher.verify(user.passwordHash, input.currentPassword))) {
      activity(this.logger, 'auth.password_change_failed', { userId, reason: 'wrong current password', ip: context.ip }, 'warn');
      throw new UnauthorizedException('Your current password is incorrect');
    }
    if (await this.hasher.verify(user.passwordHash, input.newPassword)) {
      activity(this.logger, 'auth.password_change_failed', { userId, reason: 'same as current', ip: context.ip }, 'warn');
      throw new BadRequestException('Choose a password different from your current one.');
    }

    const passwordHash = await this.hasher.hash(input.newPassword);
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
      this.prisma.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date(), revokedReason: RefreshTokenRevokedReason.PASSWORD_CHANGED },
      }),
    ]);

    activity(this.logger, 'auth.password_changed', { userId: user.id, sessionsRevoked: true, ip: context.ip }, 'warn');

    const authenticated = toAuthenticatedUser({ ...user, passwordHash });
    return { user: authenticated, tokens: await this.startSessionFor(authenticated, context) };
  }

  /**
   * Exchanges a refresh token for a new pair, and detects replay: presenting
   * an already-rotated token revokes the whole family.
   */
  async refresh(presentedToken: string, context: RequestContext): Promise<SessionTokens> {
    const tokenHash = this.tokens.hashRefreshToken(presentedToken);
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });

    if (!stored) {
      activity(this.logger, 'auth.refresh_failed', { reason: 'unknown token', ip: context.ip }, 'warn');
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (stored.revokedAt) {
      if (stored.revokedReason === RefreshTokenRevokedReason.ROTATED) {
        await this.revokeFamily(stored.tokenFamilyId, RefreshTokenRevokedReason.REUSE_DETECTED);
        activity(
          this.logger,
          'auth.refresh_reuse_detected',
          { userId: stored.userId, tokenFamilyId: stored.tokenFamilyId, familyRevoked: true, ip: context.ip },
          'warn',
        );
      } else {
        activity(this.logger, 'auth.refresh_failed', { userId: stored.userId, reason: 'token already revoked', ip: context.ip }, 'warn');
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
    if (stored.expiresAt.getTime() <= Date.now()) {
      activity(this.logger, 'auth.refresh_failed', { userId: stored.userId, reason: 'expired', ip: context.ip });
      throw new UnauthorizedException('Refresh token has expired');
    }
    if (stored.user.status !== UserStatus.ACTIVE) {
      activity(this.logger, 'auth.refresh_failed', { userId: stored.userId, reason: 'account not active', ip: context.ip }, 'warn');
      throw new UnauthorizedException('This account is not active');
    }

    // Whoever flips revoked_at from NULL wins; a concurrent duplicate is replay.
    const rotated = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date(), revokedReason: RefreshTokenRevokedReason.ROTATED },
    });
    if (rotated.count !== 1) {
      await this.revokeFamily(stored.tokenFamilyId, RefreshTokenRevokedReason.REUSE_DETECTED);
      activity(
        this.logger,
        'auth.refresh_reuse_detected',
        { userId: stored.userId, tokenFamilyId: stored.tokenFamilyId, familyRevoked: true, concurrent: true, ip: context.ip },
        'warn',
      );
      throw new UnauthorizedException('Invalid refresh token');
    }

    return this.issueTokens(toAuthenticatedUser(stored.user), stored.tokenFamilyId, context);
  }

  /** Revokes the presented token's whole family — logging out that device. Idempotent. */
  async logout(presentedToken: string): Promise<void> {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: this.tokens.hashRefreshToken(presentedToken) },
    });
    if (!stored || stored.revokedAt) return;
    await this.revokeFamily(stored.tokenFamilyId, RefreshTokenRevokedReason.LOGOUT);
    activity(this.logger, 'auth.logout', { userId: stored.userId, tokenFamilyId: stored.tokenFamilyId });
  }

  async findAuthenticatedUser(userId: string): Promise<AuthenticatedUser | null> {
    const user = await this.prisma.user.findFirst({ where: { id: userId, status: UserStatus.ACTIVE } });
    return user ? toAuthenticatedUser(user) : null;
  }

  /** A fresh login starts a new token family, so devices are revoked independently. */
  startSessionFor(user: AuthenticatedUser, context: RequestContext): Promise<SessionTokens> {
    return this.issueTokens(user, randomUUID(), context);
  }

  private async issueTokens(
    user: AuthenticatedUser,
    tokenFamilyId: string,
    context: RequestContext,
  ): Promise<SessionTokens> {
    const { token, tokenHash } = this.tokens.generateRefreshToken();
    const ttlDays = this.config.get('REFRESH_TOKEN_TTL_DAYS');

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenFamilyId,
        tokenHash,
        expiresAt: new Date(Date.now() + ttlDays * 86_400_000),
        userAgent: context.userAgent?.slice(0, 512),
        ip: context.ip?.slice(0, 64),
      },
    });

    return {
      accessToken: await this.tokens.signAccessToken(user),
      refreshToken: token,
      tokenType: 'Bearer',
      expiresIn: this.config.get('JWT_ACCESS_TTL'),
    };
  }

  private async revokeFamily(tokenFamilyId: string, reason: RefreshTokenRevokedReason): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenFamilyId, revokedAt: null },
      data: { revokedAt: new Date(), revokedReason: reason },
    });
  }
}
