import { BadRequestException, HttpException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { OAuthProvider, UserStatus, VerificationPurpose } from '@prisma/client';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { AppConfig } from '../../../config/config.module';
import { activity } from '../../../shared/logging/activity';
import { errorSummary } from '../../../shared/logging/safe-fields';
import { redactSecrets } from '../../../shared/logging/redact';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { GoogleOAuthClient, type GoogleIdentity } from '../infrastructure/google-oauth.client';
import {
  AuthService,
  toAuthenticatedUser,
  type AuthenticatedUser,
  type RequestContext,
  type SessionTokens,
} from './auth.service';
import { VerificationCodeService } from './verification-code.service';

/** The handoff code is exchanged immediately by the page Google returns to. */
const HANDOFF_TTL_MINUTES = 2;

/** A state older than this is refused — nobody spends half an hour on Google's consent screen. */
const STATE_MAX_AGE_MS = 30 * 60 * 1000;

interface OAuthState {
  /** Where the finished session is delivered. Always allowlist-checked. */
  redirect: string;
  nonce: string;
  iat: number;
}

/**
 * Google sign-in — JSMF's OAuthService without admin invitations.
 *
 * 1. `start`    — sign the state (redirect target + nonce), send the browser to Google.
 * 2. `callback` — verify the state, redeem Google's code, verify the id_token,
 *                 find, link or create the account, and redirect back with a
 *                 single-use handoff code — never tokens in a URL.
 * 3. `exchange` — the web app trades the handoff code for tokens over POST.
 */
@Injectable()
export class OAuthService {
  private readonly logger = new Logger(OAuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly google: GoogleOAuthClient,
    private readonly auth: AuthService,
    private readonly codes: VerificationCodeService,
    private readonly config: AppConfig,
  ) {}

  startGoogle(input: { redirect?: string }): string {
    if (!this.google.isEnabled) {
      activity(this.logger, 'auth.google_failed', { stage: 'start', reason: 'google sign-in disabled' }, 'warn');
      throw new BadRequestException('Google sign-in is not enabled.');
    }

    const url = this.google.buildConsentUrl(
      this.signState({
        redirect: this.resolveRedirect(input.redirect),
        nonce: randomBytes(16).toString('base64url'),
        iat: Date.now(),
      }),
    );
    activity(this.logger, 'auth.google_started', {});
    return url;
  }

  async completeGoogle(input: { code: string; state: string }, context: RequestContext): Promise<string> {
    let stage = 'state';
    let user: AuthenticatedUser;
    let state: OAuthState;
    try {
      state = this.verifyState(input.state);
      stage = 'google exchange';
      const identity = await this.google.exchangeCode(input.code);
      stage = 'account';
      user = await this.resolveUser(identity);
    } catch (cause) {
      // The message of an HttpException is our own text for the user; anything
      // else is cleaned before it is written.
      activity(
        this.logger,
        'auth.google_failed',
        {
          stage,
          reason: cause instanceof HttpException ? String(cause.message).slice(0, 120) : errorSummary(cause, redactSecrets),
          ip: context.ip,
        },
        cause instanceof HttpException ? 'warn' : 'error',
      );
      throw cause;
    }

    const handoff = await this.codes.issue({
      purpose: VerificationPurpose.OAUTH_HANDOFF,
      subject: user.id,
      userId: user.id,
      ttlMinutes: HANDOFF_TTL_MINUTES,
      format: 'token',
      ip: context.ip ?? null,
    });

    activity(this.logger, 'auth.google_callback_completed', { userId: user.id, ip: context.ip });
    const url = new URL(state.redirect);
    url.searchParams.set('code', `${user.id}.${handoff}`);
    return url.toString();
  }

  async exchangeHandoff(
    handoffCode: string,
    context: RequestContext,
  ): Promise<{ user: AuthenticatedUser; tokens: SessionTokens }> {
    const invalid = (reason = 'invalid or expired code') => {
      activity(this.logger, 'auth.google_exchange_failed', { reason, ip: context.ip }, 'warn');
      return new UnauthorizedException('That sign-in link is invalid or has expired.');
    };

    const separator = handoffCode.indexOf('.');
    if (separator <= 0) throw invalid();
    const userId = handoffCode.slice(0, separator);

    try {
      await this.codes.consume({
        purpose: VerificationPurpose.OAUTH_HANDOFF,
        subject: userId,
        code: handoffCode.slice(separator + 1),
      });
    } catch {
      throw invalid();
    }

    const user = await this.auth.findAuthenticatedUser(userId);
    if (!user) throw invalid('account not active');

    activity(this.logger, 'auth.google_exchanged', { userId: user.id, ip: context.ip });
    return { user, tokens: await this.auth.startSessionFor(user, context) };
  }

  /** Only a state we signed can choose where an error is sent — otherwise the error path is an open redirect. */
  failureRedirect(rawState: string | undefined, reason: string): string | null {
    if (!rawState) return null;
    try {
      const url = new URL(this.verifyState(rawState).redirect);
      url.searchParams.set('error', reason);
      return url.toString();
    } catch {
      return null;
    }
  }

  /**
   * Finds, links or creates the account behind a Google identity.
   *
   * Linking to an existing account by email happens only when Google says the
   * address is verified — otherwise anyone could create a Google account
   * claiming someone's email and be handed their WelcomeMe account. Email
   * accounts here are themselves verified at signup, so both sides are proven.
   */
  private async resolveUser(identity: GoogleIdentity): Promise<AuthenticatedUser> {
    const now = new Date();

    const linked = await this.prisma.oAuthAccount.findUnique({
      where: { provider_providerUserId: { provider: OAuthProvider.GOOGLE, providerUserId: identity.providerUserId } },
      include: { user: true },
    });

    if (linked) {
      if (linked.user.status !== UserStatus.ACTIVE) {
        activity(this.logger, 'auth.login_failed', { method: 'google', userId: linked.userId, reason: 'account not active' }, 'warn');
        throw new UnauthorizedException('This account is not active');
      }

      const [, user] = await this.prisma.$transaction([
        this.prisma.oAuthAccount.update({ where: { id: linked.id }, data: { lastLoginAt: now } }),
        this.prisma.user.update({
          where: { id: linked.userId },
          data: { lastLoginAt: now, avatarUrl: identity.picture ?? linked.user.avatarUrl },
        }),
      ]);
      activity(this.logger, 'auth.login', { method: 'google', userId: user.id });
      return toAuthenticatedUser(user);
    }

    if (!identity.emailVerified) {
      activity(this.logger, 'auth.login_failed', { method: 'google', reason: 'google email not verified' }, 'warn');
      throw new BadRequestException(
        'Google has not verified that email address, so it cannot be used to sign in. Please use another account.',
      );
    }

    const existing = await this.prisma.user.findUnique({ where: { email: identity.email } });

    if (existing) {
      if (existing.status !== UserStatus.ACTIVE) {
        activity(this.logger, 'auth.login_failed', { method: 'google', userId: existing.id, reason: 'account not active' }, 'warn');
        throw new UnauthorizedException('This account is not active');
      }

      // Linking, not creating: the person already has an email account and is
      // now also signing in with Google. Two accounts for one human is what
      // this avoids.
      const [, user] = await this.prisma.$transaction([
        this.prisma.oAuthAccount.create({
          data: {
            userId: existing.id,
            provider: OAuthProvider.GOOGLE,
            providerUserId: identity.providerUserId,
            email: identity.email,
            lastLoginAt: now,
          },
        }),
        this.prisma.user.update({
          where: { id: existing.id },
          data: {
            lastLoginAt: now,
            avatarUrl: existing.avatarUrl ?? identity.picture ?? null,
            emailVerifiedAt: existing.emailVerifiedAt ?? now,
          },
        }),
      ]);
      activity(this.logger, 'auth.google_linked', { userId: user.id });
      activity(this.logger, 'auth.login', { method: 'google', userId: user.id, linkedGoogleToExistingAccount: true });
      return toAuthenticatedUser(user);
    }

    const created = await this.prisma.user.create({
      data: {
        email: identity.email,
        name: identity.name.slice(0, 200),
        passwordHash: null,
        avatarUrl: identity.picture ?? null,
        emailVerifiedAt: now,
        lastLoginAt: now,
        oauthAccounts: {
          create: {
            provider: OAuthProvider.GOOGLE,
            providerUserId: identity.providerUserId,
            email: identity.email,
            lastLoginAt: now,
          },
        },
      },
    });

    activity(this.logger, 'auth.signup', { method: 'google', userId: created.id });
    return toAuthenticatedUser(created);
  }

  /**
   * Exact match against the allowlist. Prefix or hostname matching is how
   * open-redirect bugs get in — `https://welcomeme.in.evil.io` passes a naive
   * `startsWith`.
   */
  private resolveRedirect(requested?: string): string {
    const allowed = this.config.get('OAUTH_ALLOWED_REDIRECTS');
    if (!requested) return allowed[0];
    if (!allowed.includes(requested)) {
      // Only the host: the rest of an attacker-chosen URL has no place in a log.
      activity(this.logger, 'auth.google_failed', { stage: 'start', reason: 'redirect not allowlisted', host: hostOf(requested) }, 'warn');
      throw new BadRequestException('That sign-in redirect target is not allowed.');
    }
    return requested;
  }

  /** Signed, not stored: a tampered state fails verification with no table to check. */
  private signState(state: OAuthState): string {
    const payload = Buffer.from(JSON.stringify(state), 'utf8').toString('base64url');
    return `${payload}.${this.stateSignature(payload)}`;
  }

  private verifyState(raw: string): OAuthState {
    const failed = () => new BadRequestException('Google sign-in failed. Please try again.');

    const separator = raw.lastIndexOf('.');
    if (separator <= 0) throw failed();

    const payload = raw.slice(0, separator);
    const presented = Buffer.from(raw.slice(separator + 1), 'utf8');
    const expected = Buffer.from(this.stateSignature(payload), 'utf8');
    if (presented.length !== expected.length || !timingSafeEqual(presented, expected)) {
      activity(this.logger, 'auth.google_failed', { stage: 'state', reason: 'state signature mismatch' }, 'warn');
      throw failed();
    }

    const state = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as OAuthState;
    if (!state.iat || Date.now() - state.iat > STATE_MAX_AGE_MS) {
      activity(this.logger, 'auth.google_failed', { stage: 'state', reason: 'state expired' }, 'warn');
      throw failed();
    }

    // Re-checked on the way back: the allowlist may have changed meanwhile.
    state.redirect = this.resolveRedirect(state.redirect);
    return state;
  }

  private stateSignature(payload: string): string {
    return createHmac('sha256', this.config.get('OAUTH_STATE_SECRET')).update(payload).digest('base64url');
  }
}

function hostOf(url: string): string {
  try {
    return new URL(url).host.slice(0, 100);
  } catch {
    return 'invalid url';
  }
}
