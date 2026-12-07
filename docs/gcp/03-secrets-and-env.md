# Environment variables

Validated at boot by `backend/src/config/env.ts` — the API refuses to start on a missing or malformed value, and in production it refuses `STORAGE_DRIVER=local`, `PAYMENT_DRIVER=stub`, `MAIL_DRIVER=log` and the placeholder `MAIL_FROM`. Local defaults: `backend/.env.example`, `web/.env.example`.

## Backend (`welcomeme-backend`)

| Variable | Production value | Source |
| :-- | :-- | :-- |
| `NODE_ENV` | `production` | env |
| `PORT` | `4100` (Cloud Run sets it) | env |
| `DATABASE_URL` | Cloud SQL socket URL for `welcomeme-prod:asia-south1:welcomeme-postgres`, with `connection_limit=5` (already stored) | secret `WELCOMEME_DATABASE_URL` |
| `JWT_PRIVATE_KEY_BASE64` / `JWT_PUBLIC_KEY_BASE64` | `npm run keys:generate` | secrets |
| `JWT_KEY_ID` / `JWT_ISSUER` / `JWT_AUDIENCE` | defaults (`welcomeme-identity-1`, `welcomeme-identity`, `welcomeme`) | env |
| `PASSWORD_SIGNUP_ENABLED` | `true` | env |
| `GOOGLE_OAUTH_ENABLED` | `true` | env |
| `GOOGLE_CLIENT_ID` | OAuth client id | env |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-…` | secret `WELCOMEME_GOOGLE_CLIENT_SECRET` |
| `GOOGLE_CALLBACK_URL` | `https://welcomeme.in/api/auth/google/callback` | env |
| `OAUTH_STATE_SECRET` | random | secret |
| `OAUTH_ALLOWED_REDIRECTS` | `https://welcomeme.in/auth/callback` | env |
| `APP_URL` | `https://welcomeme.in` | env |
| `PUBLISHED_SITE_URL_PATTERN` | `https://{slug}.welcomeme.in` (or `https://welcomeme.in/s/{slug}` before the LB) | env |
| `APP_PUBLIC_URL` | `https://welcomeme.in/api` (only used by the local storage driver) | env |
| `CORS_ORIGINS` | `https://welcomeme.in` | env |
| `TRIAL_DURATION_MINUTES` | `120` (2 hours; also set explicitly on `welcomeme-backend`) | env |
| `ACTIVATION_PLAN_KEY` | `LIFETIME` | env |
| `LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS` | `4` (default; not set on Cloud Run): hours between "guests tried to open" digests per site, the first goes at once | env |
| `MAX_MEDIA_PER_SITE` / `MAX_IMAGE_UPLOAD_SIZE_MB` / `MAX_SITES_PER_USER` | `40` / `8` / `25` | env |
| `STORAGE_DRIVER` | `gcs` | env |
| `GCS_PRIVATE_BUCKET` / `GCS_PUBLIC_BUCKET` | `welcomeme-private-953192897249` / `welcomeme-public-953192897249` | env |
| `STORAGE_SIGNING_SECRET` | random | secret |
| `MAIL_DRIVER` | `resend` or `msg91` — switch with this one variable, as in JSMF (`smtp` cannot work on Cloud Run: outbound SMTP is blocked) | env |
| `MAIL_LOG_IN_PRODUCTION` | `true` **only before launch** (with `MAIL_DRIVER=log`): emails, sign-up codes included, go to Cloud Logging instead of being sent. Remove it when switching to resend/msg91. | env |
| `RESEND_API_KEY` | `re_…` (when `resend`) | secret `WELCOMEME_RESEND_API_KEY` |
| `MSG91_AUTH_KEY` | MSG91 auth key (when `msg91`) | secret `WELCOMEME_MSG91_AUTH_KEY` |
| `MSG91_EMAIL_TEMPLATE_ID` | id of the one passthrough template (subject `WelcomeMe - {{subject}}`, body `{{body}}`) | env |
| `MSG91_EMAIL_DOMAIN` | optional — domain verified in MSG91; defaults to `MAIL_FROM`'s | env |
| `ADMIN_EMAILS` | `milindvedi@gmail.com` — accounts with the ADMIN role (legal documents, pricing); comma-separated; applied on every request | env |
| `ACTIVATION_PLAN_INITIAL_PRICE_MINOR` | default `19900` (₹199) — only used when the plan row is first created; later changes via `/admin/pricing` | env |
| `MAIL_FROM` | `WelcomeMe <no-reply@<your domain>>` — required in production (the `.local` default is refused) | env |
| `MAIL_REPLY_TO` | `milindvedi@gmail.com` (the default) — replies to any WelcomeMe email land there; any address works, only `MAIL_FROM` must be on the verified domain | env |
| `MAIL_DAILY_QUOTA` / `MAIL_MONTHLY_QUOTA` | Resend plan limits (100 / 3000 free) | env |
| `PAYMENT_DRIVER` | `razorpay` | env |
| `RAZORPAY_KEY_ID` | `rzp_live_…` (publishable) | env |
| `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` | from Razorpay | secrets |
| `RAZORPAY_WEBHOOK_IPS` | leave empty (signature is the authentication) | env |
| `PAYMENT_RECONCILIATION_*` | defaults | env |
| `SWEEP_TRIGGER` | `http` (Cloud Scheduler) | env |
| `REDIS_ENABLED` | `false` | env |
| `RATE_LIMIT_PER_MINUTE` / `RATE_LIMIT_IP_CEILING_PER_MINUTE` | defaults (120 / 3000) | env |
| `TRUST_PROXY_RANGES` | the default **plus the load balancer's own IP** `34.149.164.109/32` — a global external LB appends its IP to `X-Forwarded-For`, so without it every visitor looks like the LB and shares one rate limit | env |
| `LOG_FORMAT` / `LOG_DEBUG` | unset (`json`) / `false` | env |

Secret names are prefixed `WELCOMEME_` so they can live beside JSMF's in one project.

## Web (`welcomeme-web`)

| Variable | Production value | When read |
| :-- | :-- | :-- |
| `BACKEND_API_URL` | the backend's `.run.app` URL | runtime |
| `ROOT_DOMAIN` | `welcomeme.in` | runtime |
| `NEXT_PUBLIC_SITE_URL` | `https://welcomeme.in` | **build time** |
| `PORT` / `HOSTNAME` | set in the Dockerfile (`3100`, `0.0.0.0`) | runtime |
