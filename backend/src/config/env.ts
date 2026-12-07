import { z } from 'zod';
import { DEFAULT_DATABASE_CONNECT_TIMEOUT_SECONDS } from '../shared/prisma/database-url';

/**
 * Values that are obviously stand-ins rather than credentials. Matched against
 * secrets whose driver is actually switched on, where a stand-in does not fail
 * loudly by itself.
 */
const PLACEHOLDER_SECRET = /placeholder|changeme|change_me|your[-_]?(key|secret)|todo|xxxx|<.+>/i;

const csv = (fallback: string) =>
  z
    .string()
    .default(fallback)
    .transform((value) =>
      value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
    );

const bool = (fallback: 'true' | 'false') =>
  z.enum(['true', 'false']).default(fallback).transform((value) => value === 'true');

/**
 * Environment is validated once, at boot, and the process refuses to start if
 * anything is missing or malformed. Discovering a missing key the first time
 * someone tries to pay is not a tradeoff worth making.
 *
 * Every key is documented in backend/.env.example and docs/gcp/03-secrets-and-env.md.
 */
const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    /** Read directly in main.ts (the logger exists before config does); declared here so a typo is caught at boot. */
    LOG_FORMAT: z.enum(['json', 'text']).optional(),
    LOG_DEBUG: bool('false'),
    GOOGLE_CLOUD_PROJECT: z
      .string()
      .regex(/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/, 'must be a Google Cloud project id')
      .optional(),
    PORT: z.coerce.number().int().positive().default(4100),
    /** Browser origins allowed to call the API directly (the web app proxies /api, so this is mostly local dev). */
    CORS_ORIGINS: csv('http://localhost:3100'),
    /** This API's own external base URL including /api. Local-storage signed links point back here. */
    APP_PUBLIC_URL: z.string().url().default('http://localhost:4100/api'),

    DATABASE_URL: z.string().url(),
    DATABASE_CONNECT_TIMEOUT_SECONDS: z.coerce
      .number()
      .int()
      .min(1)
      .max(60)
      .default(DEFAULT_DATABASE_CONNECT_TIMEOUT_SECONDS),

    // --- Auth (RS256 access tokens, opaque rotating refresh tokens) ----------
    JWT_PRIVATE_KEY_BASE64: z.string().min(1),
    JWT_PUBLIC_KEY_BASE64: z.string().min(1),
    JWT_KEY_ID: z.string().default('welcomeme-identity-1'),
    JWT_ISSUER: z.string().default('welcomeme-identity'),
    JWT_AUDIENCE: z.string().default('welcomeme'),
    JWT_ACCESS_TTL: z.string().regex(/^\d+[smhd]$/, 'e.g. 15m').default('15m'),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),

    // --- Sign-in methods ---------------------------------------------------------
    /**
     * Email + password signup (verified by an emailed code). Off: the signup
     * routes answer 404 and /auth/methods tells clients to hide the form.
     * Existing password accounts can still sign in and reset either way.
     */
    PASSWORD_SIGNUP_ENABLED: bool('true'),
    GOOGLE_OAUTH_ENABLED: bool('false'),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    /** Must match an Authorised redirect URI on the OAuth client exactly. */
    GOOGLE_CALLBACK_URL: z.string().url().default('http://localhost:3100/api/auth/google/callback'),
    OAUTH_STATE_SECRET: z.string().min(16),
    /** Exact-match allowlist of where a finished sign-in may be delivered. */
    OAUTH_ALLOWED_REDIRECTS: csv('http://localhost:3100/auth/callback'),
    /**
     * Accounts that are admins (legal documents, pricing), by email,
     * comma-separated. Checked on every request, so adding or removing an
     * address takes effect with the next revision — no database edit.
     */
    ADMIN_EMAILS: csv('').transform((list) => list.map((email) => email.toLowerCase())),

    // --- Product ----------------------------------------------------------------
    /** The web app's base URL — where emails link to (dashboard, activation). */
    APP_URL: z.string().url().default('http://localhost:3100'),
    /**
     * How a published site's public address is built. `{slug}` is replaced.
     *   production, wildcard DNS live : https://{slug}.welcomeme.in
     *   before wildcard DNS exists    : https://welcomeme.in/s/{slug}
     *   local                         : http://{slug}.localhost:3100
     */
    PUBLISHED_SITE_URL_PATTERN: z
      .string()
      .refine((value) => value.includes('{slug}'), 'must contain {slug}')
      .default('http://{slug}.localhost:3100'),
    /** The free window after first publish before the site locks. */
    TRIAL_DURATION_MINUTES: z.coerce.number().int().min(1).max(7 * 24 * 60).default(120),
    /** The plan charged for activation (a row in `plans`). */
    ACTIVATION_PLAN_KEY: z.string().default('LIFETIME'),
    /** Price (paise) of the plan when it is first created. Later changes are made in /admin/pricing. */
    ACTIVATION_PLAN_INITIAL_PRICE_MINOR: z.coerce.number().int().min(100).default(19900),
    /** At most one "someone tried to view your invitation" email per site per this many hours. */
    /** Hours between "N guests tried to open your invitation" digests per site (the first goes at once). */
    LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS: z.coerce.number().int().min(1).max(168).default(4),
    /** Photos a single site may hold — the "reasonable storage limit" of a lifetime plan. */
    MAX_MEDIA_PER_SITE: z.coerce.number().int().min(1).max(500).default(40),
    MAX_IMAGE_UPLOAD_SIZE_MB: z.coerce.number().int().positive().max(25).default(8),
    MAX_SITES_PER_USER: z.coerce.number().int().min(1).max(1000).default(25),

    // --- Storage ----------------------------------------------------------------
    STORAGE_DRIVER: z.enum(['local', 'gcs']).default('local'),
    STORAGE_LOCAL_ROOT: z.string().default('.storage'),
    STORAGE_SIGNING_SECRET: z.string().min(16),
    STORAGE_SIGNED_URL_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
    /** Bucket names the local driver files objects under (directories on disk). */
    STORAGE_PRIVATE_BUCKET: z.string().default('welcomeme-private'),
    STORAGE_PUBLIC_BUCKET: z.string().default('welcomeme-public'),
    GCS_PRIVATE_BUCKET: z.string().optional(),
    GCS_PUBLIC_BUCKET: z.string().optional(),
    GCS_PROJECT_ID: z.string().optional(),

    // --- Redis (off in V1) --------------------------------------------------------
    REDIS_ENABLED: bool('false'),
    REDIS_URL: z.string().url().optional(),

    // --- Rate limiting & proxies ------------------------------------------------
    RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(120),
    RATE_LIMIT_IP_CEILING_PER_MINUTE: z.coerce.number().int().positive().default(3_000),
    /** See JSMF docs/gcp/02-deployment-guide.md Phase 9.1 — a list, not a hop count. */
    TRUST_PROXY_RANGES: csv(
      'loopback,linklocal,uniquelocal,34.96.0.0/12,35.191.0.0/16,130.211.0.0/22,66.249.64.0/19',
    ),
    /** Optional second lock on the webhook (IPv4/CIDR, comma-separated). Empty = signature-only. */
    RAZORPAY_WEBHOOK_IPS: csv(''),

    // --- Email (switchable, exactly as JSMF) ---------------------------------------
    /**
     * log    — print to the application log (development; refused in production)
     * resend — Resend HTTPS API (RESEND_API_KEY)
     * msg91  — MSG91 Email API (MSG91_AUTH_KEY + one passthrough template:
     *          subject {{subject}}, body {{body}}); the emails themselves are
     *          still written here, so switching never changes what people get
     * smtp   — any SMTP relay. Cloud Run blocks outbound SMTP ports, so local only.
     * Switching is this one variable on the Cloud Run service — no redeploy.
     */
    MAIL_DRIVER: z.enum(['log', 'smtp', 'resend', 'msg91']).default('log'),
    /**
     * Pre-launch only: lets a production deployment run with MAIL_DRIVER=log
     * before an email provider exists — sign-up codes then appear in Cloud
     * Logging (readable by project owners only). Has no effect once MAIL_DRIVER
     * is resend or msg91. Never leave it on with real users.
     */
    MAIL_LOG_IN_PRODUCTION: bool('false'),
    MAIL_FROM: z.string().default('WelcomeMe <no-reply@welcomeme.local>'),
    /**
     * Where replies to our no-reply mail go — the owner's own inbox. Any
     * address works here: only MAIL_FROM has to be on the verified domain.
     */
    MAIL_REPLY_TO: z.string().email().default('milindvedi@gmail.com'),
    RESEND_API_KEY: z.string().optional(),
    MSG91_AUTH_KEY: z.string().optional(),
    MSG91_EMAIL_TEMPLATE_ID: z.string().optional(),
    /** Domain verified in MSG91 → Email → Domains. Defaults to the MAIL_FROM domain. */
    MSG91_EMAIL_DOMAIN: z.string().optional(),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    /** What the active plan allows — sends are counted against these (no provider reports remaining allowance). */
    MAIL_DAILY_QUOTA: z.coerce.number().int().positive().default(100),
    MAIL_MONTHLY_QUOTA: z.coerce.number().int().positive().default(3000),

    // --- Payments ---------------------------------------------------------------
    PAYMENT_DRIVER: z.enum(['stub', 'razorpay']).default('stub'),
    RAZORPAY_KEY_ID: z.string().optional(),
    RAZORPAY_KEY_SECRET: z.string().optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
    STUB_PAYMENT_SECRET: z.string().min(16).optional(),
    PAYMENT_RECONCILIATION_ENABLED: bool('true'),
    PAYMENT_RECONCILIATION_STALE_AFTER_MINUTES: z.coerce.number().int().positive().default(10),
    PAYMENT_RECONCILIATION_GIVE_UP_AFTER_HOURS: z.coerce.number().int().positive().default(72),
    PAYMENT_RECONCILIATION_BATCH_SIZE: z.coerce.number().int().positive().max(200).default(50),

    /**
     * Where the 5-minute background sweeps (payment reconciliation, owner
     * notifications) get their clock.
     *   cron — in-process timer. Docker Compose, a VM, or min-instances >= 1.
     *   http — Cloud Scheduler POSTs /api/internal/sweeps with an IAM identity
     *          token. Required on Cloud Run with min-instances=0.
     */
    SWEEP_TRIGGER: z.enum(['cron', 'http']).default('cron'),

    // --- Seed ---------------------------------------------------------------------
    /** Price of the LIFETIME plan created by `npm run db:seed`, in paise. */
    SEED_ACTIVATION_PRICE_MINOR: z.coerce.number().int().positive().default(49_900),
  })
  .superRefine((env, ctx) => {
    const require = (key: keyof typeof env, because: string) => {
      if (!env[key]) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: `${key} is required when ${because}` });
      }
    };

    if (env.RATE_LIMIT_IP_CEILING_PER_MINUTE < env.RATE_LIMIT_PER_MINUTE) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['RATE_LIMIT_IP_CEILING_PER_MINUTE'],
        message:
          'must be >= RATE_LIMIT_PER_MINUTE — an inverted ceiling puts everyone on a shared network into one allowance',
      });
    }

    if (env.STORAGE_DRIVER === 'gcs') {
      require('GCS_PRIVATE_BUCKET', 'STORAGE_DRIVER=gcs');
      require('GCS_PUBLIC_BUCKET', 'STORAGE_DRIVER=gcs');
      if (env.GCS_PRIVATE_BUCKET && env.GCS_PRIVATE_BUCKET === env.GCS_PUBLIC_BUCKET) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['GCS_PUBLIC_BUCKET'],
          message: 'GCS_PUBLIC_BUCKET must differ from GCS_PRIVATE_BUCKET — visibility is a property of the bucket',
        });
      }
    }

    if (env.MAIL_DRIVER === 'resend') require('RESEND_API_KEY', 'MAIL_DRIVER=resend');
    if (env.MAIL_DRIVER === 'msg91') {
      require('MSG91_AUTH_KEY', 'MAIL_DRIVER=msg91');
      require('MSG91_EMAIL_TEMPLATE_ID', 'MAIL_DRIVER=msg91');
    }
    if (env.MAIL_DRIVER === 'smtp') {
      require('SMTP_HOST', 'MAIL_DRIVER=smtp');
      require('SMTP_USER', 'MAIL_DRIVER=smtp');
      require('SMTP_PASSWORD', 'MAIL_DRIVER=smtp');
    }
    if (env.GOOGLE_OAUTH_ENABLED) {
      require('GOOGLE_CLIENT_ID', 'GOOGLE_OAUTH_ENABLED=true');
      require('GOOGLE_CLIENT_SECRET', 'GOOGLE_OAUTH_ENABLED=true');
    }
    if (env.REDIS_ENABLED) require('REDIS_URL', 'REDIS_ENABLED=true');
    if (env.PAYMENT_DRIVER === 'stub') require('STUB_PAYMENT_SECRET', 'PAYMENT_DRIVER=stub');

    if (env.PAYMENT_DRIVER === 'razorpay') {
      for (const key of ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'] as const) {
        const value = env[key];
        if (!value) {
          require(key, 'PAYMENT_DRIVER=razorpay');
        } else if (PLACEHOLDER_SECRET.test(value)) {
          // A placeholder passes every presence check and then silently rejects
          // every webhook — a buyer who closes the tab after paying would never
          // be activated. Refusing to boot makes that an obvious failure.
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `${key} still looks like a placeholder — copy the real value from the Razorpay dashboard`,
          });
        }
      }
    }

    if (env.NODE_ENV === 'production') {
      const refuse = (key: keyof typeof env, message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message });

      if (env.STORAGE_DRIVER === 'local') {
        refuse('STORAGE_DRIVER', 'STORAGE_DRIVER=local is development-only — use gcs in production');
      }
      if (env.PAYMENT_DRIVER === 'stub') {
        refuse('PAYMENT_DRIVER', 'PAYMENT_DRIVER=stub simulates payments and must not be used in production');
      }
      if (env.MAIL_DRIVER === 'log' && !env.MAIL_LOG_IN_PRODUCTION) {
        refuse(
          'MAIL_DRIVER',
          'MAIL_DRIVER=log only writes emails to the log and must not be used in production ' +
            '(before launch, MAIL_LOG_IN_PRODUCTION=true allows it explicitly)',
        );
      }
      // The defaults are placeholders: mail "from" an unverified domain is
      // rejected or spam-foldered, and replies would go nowhere. (Irrelevant
      // while nothing is sent.)
      if (env.MAIL_DRIVER !== 'log' && /\.local>?\s*$/i.test(env.MAIL_FROM)) {
        refuse('MAIL_FROM', 'Set MAIL_FROM to an address on your verified sending domain, e.g. "WelcomeMe <no-reply@yourdomain>"');
      }
      if (/\.local$/i.test(env.MAIL_REPLY_TO)) {
        refuse('MAIL_REPLY_TO', 'Set MAIL_REPLY_TO to a mailbox someone reads');
      }
    }
  });

export type Env = z.infer<typeof schema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = schema.safeParse(raw);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  return result.data;
}
