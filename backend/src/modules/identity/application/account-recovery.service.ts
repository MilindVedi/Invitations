import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { RefreshTokenRevokedReason, UserStatus, VerificationPurpose } from '@prisma/client';
import { activity } from '../../../shared/logging/activity';
import { MailService } from '../../../shared/mail/application/mail.service';
import { passwordResetCodeEmail, signupCodeEmail } from '../../../shared/mail/templates/auth-templates';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PasswordHasher } from '../domain/password-hasher.port';
import {
  AuthService,
  toAuthenticatedUser,
  type AuthenticatedUser,
  type RequestContext,
  type SessionTokens,
} from './auth.service';
import { VerificationCodeService } from './verification-code.service';

/** Long enough to find the message, short enough that a guessed code is dead. */
const SIGNUP_CODE_TTL_MINUTES = 15;
const RESET_CODE_TTL_MINUTES = 15;

export interface CodeIssued {
  channel: 'email';
  expiresInMinutes: number;
}

/**
 * Email signup and password reset — JSMF's AccountRecoveryService, with
 * delivery simplified to email only (JSMF's WhatsApp/SMS fallbacks are not
 * carried over; MailService throws a safe 503 if a code cannot be sent).
 *
 * Both flows have the same shape: issue a code, email it, exchange it. Neither
 * creates or changes anything until the code comes back.
 */
@Injectable()
export class AccountRecoveryService {
  private readonly logger = new Logger(AccountRecoveryService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: PasswordHasher,
    private readonly codes: VerificationCodeService,
    private readonly mail: MailService,
    private readonly auth: AuthService,
  ) {}

  // --- signup --------------------------------------------------------------

  /**
   * Step one: hold the details, send a code. **No account is created here.**
   * The password is hashed now and parked in the code's metadata, so an
   * address that never verifies leaves nothing behind and the plaintext is
   * typed once.
   */
  async startSignup(
    input: { email: string; name?: string; password: string },
    context: RequestContext,
  ): Promise<CodeIssued> {
    const email = input.email.trim().toLowerCase();
    const name = (input.name?.trim() || email.split('@')[0]).slice(0, 200);

    if (await this.prisma.user.findUnique({ where: { email } })) {
      activity(this.logger, 'auth.signup_refused', { reason: 'email already registered', ip: context.ip }, 'warn');
      // Explicit: any signup form that refuses duplicates already reveals this.
      throw new ConflictException(
        'An account with this email already exists. Sign in instead, or use "Forgot password".',
      );
    }

    const code = await this.codes.issue({
      purpose: VerificationPurpose.EMAIL_VERIFICATION,
      subject: email,
      ttlMinutes: SIGNUP_CODE_TTL_MINUTES,
      metadata: { name, passwordHash: await this.hasher.hash(input.password) },
      ip: context.ip ?? null,
      format: 'digits',
    });

    const message = signupCodeEmail({ code, name: input.name?.trim() || undefined, expiresInMinutes: SIGNUP_CODE_TTL_MINUTES });
    await this.mail.send({ to: { email }, ...message, tag: 'signup-code' });

    activity(this.logger, 'auth.signup_code_sent', { channel: 'email', ip: context.ip });
    return { channel: 'email', expiresInMinutes: SIGNUP_CODE_TTL_MINUTES };
  }

  /**
   * Step two: the code becomes the account. The duplicate check runs again —
   * the address may have been taken (by a Google sign-in, say) while the
   * person was reading their email.
   */
  async completeSignup(
    input: { email: string; code: string },
    context: RequestContext,
  ): Promise<{ user: AuthenticatedUser; tokens: SessionTokens }> {
    const email = input.email.trim().toLowerCase();

    const verified = await this.codes
      .consume({
        purpose: VerificationPurpose.EMAIL_VERIFICATION,
        subject: email,
        code: input.code,
      })
      .catch((error: unknown) => {
        activity(this.logger, 'auth.signup_verify_failed', { reason: 'code invalid or expired', ip: context.ip }, 'warn');
        throw error;
      });

    const { name, passwordHash } = verified.metadata as { name?: string; passwordHash?: string };
    if (!name || !passwordHash) {
      activity(this.logger, 'auth.signup_verify_failed', { reason: 'code carried no signup details', ip: context.ip }, 'error');
      throw new ConflictException('That signup could not be completed. Please start again.');
    }

    if (await this.prisma.user.findUnique({ where: { email } })) {
      activity(this.logger, 'auth.signup_verify_failed', { reason: 'email registered meanwhile', ip: context.ip }, 'warn');
      throw new ConflictException('An account with this email already exists. Sign in instead.');
    }

    const user = await this.prisma.user.create({
      data: { email, name, passwordHash, emailVerifiedAt: new Date(), lastLoginAt: new Date() },
    });

    activity(this.logger, 'auth.signup', { method: 'email', userId: user.id, ip: context.ip });

    const authenticated = toAuthenticatedUser(user);
    return { user: authenticated, tokens: await this.auth.startSessionFor(authenticated, context) };
  }

  // --- password reset ------------------------------------------------------

  /**
   * Sends a reset code if there is an account to reset — and answers the same
   * either way, because the person asking is by definition not signed in and
   * this must not become a "does this email have an account" oracle.
   *
   * A Google-only account gets a code too, to set its first password.
   */
  async startPasswordReset(input: { email: string }, context: RequestContext): Promise<CodeIssued> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || user.status !== UserStatus.ACTIVE) {
      activity(this.logger, 'auth.password_forgot_requested', { accountFound: false, ip: context.ip });
      return { channel: 'email', expiresInMinutes: RESET_CODE_TTL_MINUTES };
    }

    const code = await this.codes.issue({
      purpose: VerificationPurpose.PASSWORD_RESET,
      subject: email,
      ttlMinutes: RESET_CODE_TTL_MINUTES,
      userId: user.id,
      ip: context.ip ?? null,
      format: 'digits',
    });

    const message = passwordResetCodeEmail({
      code,
      expiresInMinutes: RESET_CODE_TTL_MINUTES,
      firstPassword: user.passwordHash === null,
    });
    await this.mail.send({ to: { email }, ...message, tag: 'password-reset-code' });

    activity(this.logger, 'auth.password_forgot_requested', {
      accountFound: true,
      userId: user.id,
      firstPassword: user.passwordHash === null,
      ip: context.ip,
    });
    return { channel: 'email', expiresInMinutes: RESET_CODE_TTL_MINUTES };
  }

  /** Checks the code without consuming it, so the UI can validate before asking for the new password. */
  async verifyResetCode(input: { email: string; code: string }, context: RequestContext = {}): Promise<void> {
    const verified = await this.codes
      .verify({
        purpose: VerificationPurpose.PASSWORD_RESET,
        subject: input.email.trim().toLowerCase(),
        code: input.code,
      })
      .catch((error: unknown) => {
        activity(this.logger, 'auth.reset_code_failed', { stage: 'verify', ip: context.ip }, 'warn');
        throw error;
      });
    activity(this.logger, 'auth.reset_code_verified', { userId: verified.userId ?? undefined, ip: context.ip });
  }

  /**
   * Sets the new password and signs every existing session out — someone
   * resetting may be doing it because another person has their account.
   */
  async completePasswordReset(
    input: { email: string; code: string; password: string },
    context: RequestContext,
  ): Promise<{ user: AuthenticatedUser; tokens: SessionTokens }> {
    const email = input.email.trim().toLowerCase();

    await this.codes
      .consume({ purpose: VerificationPurpose.PASSWORD_RESET, subject: email, code: input.code })
      .catch((error: unknown) => {
        activity(this.logger, 'auth.reset_code_failed', { stage: 'reset', ip: context.ip }, 'warn');
        throw error;
      });

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== UserStatus.ACTIVE) {
      activity(this.logger, 'auth.password_reset_failed', { reason: 'account unavailable', ip: context.ip }, 'warn');
      throw new ConflictException('That account is no longer available.');
    }

    const passwordHash = await this.hasher.hash(input.password);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, emailVerifiedAt: user.emailVerifiedAt ?? new Date(), lastLoginAt: new Date() },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date(), revokedReason: RefreshTokenRevokedReason.PASSWORD_CHANGED },
      }),
    ]);

    activity(this.logger, 'auth.password_reset', { userId: user.id, ip: context.ip }, 'warn');

    const authenticated = toAuthenticatedUser({ ...user, passwordHash });
    return { user: authenticated, tokens: await this.auth.startSessionFor(authenticated, context) };
  }
}
