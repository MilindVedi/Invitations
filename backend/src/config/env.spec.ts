import { describe, expect, it } from 'vitest';
import { validateEnv } from './env';

/** A complete production configuration — what Cloud Run is given. */
const production = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgresql://welcomeme:pw@localhost/welcomeme?host=/cloudsql/p:r:i',
  JWT_PRIVATE_KEY_BASE64: 'cHJpdmF0ZQ==',
  JWT_PUBLIC_KEY_BASE64: 'cHVibGlj',
  OAUTH_STATE_SECRET: 'a-random-state-secret-of-enough-length',
  STORAGE_DRIVER: 'gcs',
  STORAGE_SIGNING_SECRET: 'a-random-storage-signing-secret',
  GCS_PRIVATE_BUCKET: 'welcomeme-private-1',
  GCS_PUBLIC_BUCKET: 'welcomeme-public-1',
  MAIL_DRIVER: 'resend',
  RESEND_API_KEY: 're_live_key',
  MAIL_FROM: 'WelcomeMe <no-reply@example.in>',
  MAIL_REPLY_TO: 'support@example.in',
  PAYMENT_DRIVER: 'razorpay',
  RAZORPAY_KEY_ID: 'rzp_live_abc',
  RAZORPAY_KEY_SECRET: 'live-secret-value',
  RAZORPAY_WEBHOOK_SECRET: 'live-webhook-secret',
};

function problems(env: Record<string, string>): string {
  try {
    validateEnv(env);
    return '';
  } catch (error) {
    return (error as Error).message;
  }
}

describe('production environment', () => {
  it('accepts a complete configuration', () => {
    expect(problems(production)).toBe('');
  });

  it.each([
    ['STORAGE_DRIVER', 'local'],
    ['PAYMENT_DRIVER', 'stub'],
    ['MAIL_DRIVER', 'log'],
  ])('refuses the development-only %s=%s', (key, value) => {
    expect(problems({ ...production, [key]: value, STUB_PAYMENT_SECRET: 'x'.repeat(32) })).toContain(key);
  });

  it('refuses the placeholder MAIL_FROM, so mail never goes out from a domain we do not own', () => {
    const { MAIL_FROM: _from, ...withoutFrom } = production;
    expect(problems(withoutFrom)).toContain('MAIL_FROM');
  });

  it("sends replies to the owner's inbox unless told otherwise", () => {
    const { MAIL_REPLY_TO: _replyTo, ...withoutReplyTo } = production;
    expect(validateEnv(withoutReplyTo).MAIL_REPLY_TO).toBe('milindvedi@gmail.com');
    expect(problems({ ...production, MAIL_REPLY_TO: 'support@welcomeme.local' })).toContain('MAIL_REPLY_TO');
  });

  it('allows the log mail driver before launch only when explicitly opted in', () => {
    const preLaunch = { ...production, MAIL_DRIVER: 'log', MAIL_FROM: 'WelcomeMe <no-reply@welcomeme.local>' };
    expect(problems(preLaunch)).toContain('MAIL_LOG_IN_PRODUCTION=true');
    expect(problems({ ...preLaunch, MAIL_LOG_IN_PRODUCTION: 'true' })).toBe('');
  });

  it('refuses placeholder Razorpay secrets', () => {
    expect(problems({ ...production, RAZORPAY_KEY_SECRET: 'your_key_secret' })).toContain('placeholder');
  });
});
