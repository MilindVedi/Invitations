# GCP infrastructure (live)

What runs in production, how a request gets through it, and how code reaches it. This is the **inventory**: it describes what exists today. [02-deployment-guide.md](02-deployment-guide.md) has the commands to build it from scratch, and [03-secrets-and-env.md](03-secrets-and-env.md) lists every setting.

*Last verified against the live project: 2026-11-29.*

| | |
| :-- | :-- |
| Project | `welcomeme-prod` (number `953192897249`), organisation `milindvedi-org`, owner account `milindvedi@gmail.com` |
| Region | `asia-south1` (Mumbai) for everything regional; the load balancer and certificate are global |
| Domain | `welcomeme.in` (registrar and DNS: GoDaddy) |
| Isolation | Nothing is shared with JSMF's project. All resources are prefixed `welcomeme-` / `WELCOMEME_`. |

---

## 1. The big picture

```mermaid
flowchart LR
  guest([Guest / owner browser])
  rzp([Razorpay])
  dns[[GoDaddy DNS<br/>welcomeme.in, *.welcomeme.in]]

  subgraph edge [Global edge]
    lb[External HTTPS load balancer<br/>IP 34.149.164.109<br/>wildcard cert, Cloud CDN]
  end

  subgraph run [Cloud Run, asia-south1]
    web[welcomeme-web<br/>Next.js, public]
    api[welcomeme-backend<br/>NestJS, private]
  end

  subgraph data [Data]
    sql[(Cloud SQL<br/>welcomeme-postgres)]
    pub[(GCS public bucket<br/>photos)]
    priv[(GCS private bucket<br/>archive / trash)]
    sm[[Secret Manager<br/>WELCOMEME_*]]
  end

  sched[Cloud Scheduler<br/>welcomeme-sweeps, every 5 min]
  resend([Resend email])

  guest --> dns --> lb --> web
  rzp -- webhook --> lb
  web -- "/api/* + Google ID token" --> api
  sched -- "OIDC token" --> api
  api --> sql
  api --> pub
  api --> priv
  sm -. "env at start" .-> api
  api --> resend
  guest -- "photos by exact link" --> pub
```

**Rules this layout enforces:**
- **Only the web service is public.** The API (`welcomeme-backend`) needs a Google identity token. Only `welcomeme-web` (proxying `/api/*`) and `welcomeme-scheduler` may invoke it.
- **The browser only ever talks to `welcomeme.in`** (plus the public photo bucket). It never sees the backend's address.
- **One web deployment serves everything:** the marketing pages, the studio, the dashboard and every customer site (`<slug>.welcomeme.in` → `/s/<slug>`).
- **Scheduled jobs can't be triggered from outside.** The web proxy refuses `/api/internal/*`, so jobs only run from Cloud Scheduler calling the backend directly.

## 2. Resource inventory

### Edge and networking (global)

| Resource | Name | Notes |
| :-- | :-- | :-- |
| Global static IP | `welcomeme-ip` = `34.149.164.109` | DNS `A @` and `A *` point here |
| Serverless NEG | `welcomeme-web-neg` (asia-south1) | → Cloud Run `welcomeme-web` |
| Backend service | `welcomeme-web-bes` | `EXTERNAL_MANAGED`, Cloud CDN on, cache mode `USE_ORIGIN_HEADERS` (caches only what the app marks cacheable) |
| URL map (HTTPS) | `welcomeme-urlmap` | Default → `welcomeme-web-bes`; host `www.welcomeme.in` → 301 to `https://welcomeme.in` |
| URL map (HTTP) | `welcomeme-http-redirect` | Everything → 301 to HTTPS |
| Target proxies | `welcomeme-https-proxy` (cert map), `welcomeme-http-proxy` | |
| Forwarding rules | `welcomeme-https` (:443), `welcomeme-http` (:80) | Both on `welcomeme-ip` |
| Certificate | `welcomeme-cert` | Google-managed, `welcomeme.in` + `*.welcomeme.in`, DNS authorisation `welcomeme-dns-auth` (CNAME `_acme-challenge`) |
| Certificate map | `welcomeme-cert-map` | Entries `welcomeme-apex`, `welcomeme-wildcard` |

**Why a load balancer, not Firebase Hosting like JSMF:** customer sites live on wildcard subdomains. Firebase Hosting can't serve a wildcard and rewrites the `Host` header, and Cloud Run's own domain mapping isn't offered in asia-south1. The load balancer keeps `Host`, so `src/proxy.ts` can tell which site was asked for. Background: [../02-architecture.md](../02-architecture.md#wildcard-subdomains--the-one-hosting-difference-from-jsmf).

### DNS (GoDaddy)

| Type | Name | Value | Purpose |
| :-- | :-- | :-- | :-- |
| A | `@` | `34.149.164.109` | `welcomeme.in` → load balancer |
| A | `*` | `34.149.164.109` | every `<slug>.welcomeme.in` |
| CNAME | `www` | `welcomeme.in.` | Redirected to the apex by the URL map |
| CNAME | `_acme-challenge` | `a8fd5aee-….authorize.certificatemanager.goog` | Lets Google issue and renew the wildcard certificate. **Never remove it** |
| TXT / MX / CNAME | `resend._domainkey`, `send`, `_dmarc` | from Resend | Email authentication (DKIM, SPF, bounce domain, DMARC) |
| NS / SOA | `@` | GoDaddy | |

### Compute (Cloud Run, asia-south1)

| Service | Exposure | Runs as | Size | Scaling | Other |
| :-- | :-- | :-- | :-- | :-- | :-- |
| `welcomeme-web` | Public (`allUsers` invoker); ingress `internal-and-cloud-load-balancing` since 2026-11-30 (reachable only through the load balancer; the `.run.app` URL returns 404) | `welcomeme-web` SA | 1 vCPU, 512 MiB, concurrency 80 | min 0, max 5 | Startup CPU boost; env `BACKEND_API_URL`, `ROOT_DOMAIN=welcomeme.in` |
| `welcomeme-backend` | Private (IAM: invoker only for the web and scheduler SAs) | `welcomeme-backend` SA | 1 vCPU, 512 MiB, concurrency 80 | min 0, max 3 | Cloud SQL socket attached; runs `prisma migrate deploy` on every start |

### Data

| Resource | Name | Configuration |
| :-- | :-- | :-- |
| Cloud SQL | `welcomeme-postgres` | Postgres 16, `db-f1-micro` (25 connections), zonal, 10 GB SSD auto-grow, encrypted connections only, deletion protection, daily backups at 13:00 UTC kept ×7, IAM auth flag on. **Point-in-time recovery: off** (§8) |
| Database / user | `welcomeme` / `welcomeme` | Prisma pool `connection_limit=5` per instance × max 3 instances = 15 ≤ 22 usable |
| Bucket (public) | `welcomeme-public-953192897249` | Uniform access; `allUsers` = `legacyObjectReader`, so a photo opens by exact link but the bucket can't be listed |
| Bucket (private) | `welcomeme-private-953192897249` | Public access prevented. Holds the archive (`trash/sites/<id>/…`) of every photo a user removed. User files are never destroyed ([../03-data-model.md](../03-data-model.md)) |

The database itself refuses `DELETE`/`TRUNCATE` on user, money and history tables, and `audit_logs` is append-only. See [../03-data-model.md](../03-data-model.md).

### Secrets (Secret Manager)

All are read by `welcomeme-backend` only, granted per secret rather than project-wide, and loaded as env vars at revision start (`:latest`).

| Secret | Holds |
| :-- | :-- |
| `WELCOMEME_DATABASE_URL` | Prisma URL over the Cloud SQL socket |
| `WELCOMEME_JWT_PRIVATE_KEY_BASE64` / `WELCOMEME_JWT_PUBLIC_KEY_BASE64` | RS256 signing pair for sessions |
| `WELCOMEME_OAUTH_STATE_SECRET` | Signs the Google sign-in state |
| `WELCOMEME_GOOGLE_CLIENT_SECRET` | Client secret of the Google OAuth web client `953192897249-00ggkev52qg77mhvinu07l21676hlb19` (created 2026-12-04; redirect `https://welcomeme.in/api/auth/google/callback`, origin `https://welcomeme.in`) |
| `WELCOMEME_STORAGE_SIGNING_SECRET` | Signs upload/download tokens |
| `WELCOMEME_RAZORPAY_KEY_SECRET` / `WELCOMEME_RAZORPAY_WEBHOOK_SECRET` | Razorpay, **live mode** since 2026-11-30 (label `mode=live`). Version 1 of each holds the old test values (kept, enabled, unused); `KEY_SECRET` version 2 was a mis-paste and is **disabled** |
| `WELCOMEME_RESEND_API_KEY` | v2 = WelcomeMe's own production Resend key (v1, a copy of JSMF's key, is superseded) |
| `WELCOMEME_DB_ROOT_PASSWORD` | `postgres` admin password. Not mounted anywhere; project owners only |

Rotating a secret: add a version, then `gcloud run services update welcomeme-backend --region=asia-south1` so a new revision reads it.

### Scheduling

| Job | Schedule | Target | Auth |
| :-- | :-- | :-- | :-- |
| `welcomeme-sweeps` | `*/5 * * * *` | `POST https://welcomeme-backend-…run.app/api/internal/sweeps` | OIDC token as `welcomeme-scheduler` |

One call runs every sweep: trial-ended emails, locked-visit digests and Razorpay reconciliation.

### CI/CD

| Resource | Name | Notes |
| :-- | :-- | :-- |
| Artifact Registry | `cloud-run-source-deploy` (Docker, asia-south1) | Images tagged with the commit SHA. No cleanup policy yet (§8) |
| Trigger | `welcomeme-backend-deploy` | Push to `main` touching `backend/**` → [`deploy/cloudbuild/backend.cloudbuild.yaml`](../../deploy/cloudbuild/backend.cloudbuild.yaml) |
| Trigger | `welcomeme-web-deploy` | Push to `main` touching `web/**` → [`deploy/cloudbuild/web.cloudbuild.yaml`](../../deploy/cloudbuild/web.cloudbuild.yaml) |
| Build identity | `welcomeme-deployer` SA | Not the default Compute account, which would have project-wide Editor |

## 3. Request paths

### A guest opens an invitation

```mermaid
sequenceDiagram
  participant G as Guest (WhatsApp link)
  participant LB as Load balancer + CDN
  participant W as welcomeme-web
  participant A as welcomeme-backend
  participant DB as Cloud SQL
  G->>LB: GET https://rahul-birthday.welcomeme.in/
  LB->>W: same request, Host kept, X-Forwarded-For: guest, LB
  W->>W: proxy.ts: Host → slug, rewrite to /s/rahul-birthday
  W->>A: GET /api/public/sites/rahul-birthday (ID token)
  A->>DB: published, not deleted? trial / activation state
  A-->>W: content or locked
  W-->>G: rendered invitation (no-store)
  G->>LB: photos from storage.googleapis.com/welcomeme-public-…
```

### The owner uses the dashboard
The browser calls `https://welcomeme.in/api/...` with its session JWT in `Authorization`. `proxy.ts` forwards the call and puts the web service's Google ID token in `X-Serverless-Authorization`, so the user's token and the service-to-service token never collide.

### A payment completes
Checkout runs in the browser with Razorpay. The order then settles through any of three routes, all idempotent: the page's verify call, the webhook `POST https://welcomeme.in/api/webhooks/razorpay` (HMAC-checked), or the 5-minute reconciliation sweep. Every money event is written to `audit_logs`. Details: [../02-architecture.md](../02-architecture.md#activation-payment).

### Email
The backend calls the Resend HTTPS API, sending as `WelcomeMe <no-reply@welcomeme.in>` with replies to `milindvedi@gmail.com`. Switching to MSG91 is one env var. Cloud Run blocks SMTP, so only HTTPS providers work.

### Client IP and rate limits
The load balancer appends `<client>, 34.149.164.109` to `X-Forwarded-For`, and Cloud Run adds a Google front-end hop. The backend trusts only the ranges in `TRUST_PROXY_RANGES` (Google front ends, Cloud Run, **and the load balancer's own IP**), so `req.ip` is the real visitor and a forged `X-Forwarded-For` is ignored. Without the load balancer's IP in that list, every visitor would share one rate-limit bucket. Check it at `https://welcomeme.in/api/health/client-ip`.

## 4. Deploy pipeline

```mermaid
flowchart LR
  push[git push main] --> trig{Which paths<br/>changed?}
  trig -- backend/** --> bb[Build image] --> bp[Push to Artifact Registry] --> bd[gcloud run services update<br/>welcomeme-backend] --> mig[Container start:<br/>prisma migrate deploy] --> ok1[New revision serves]
  trig -- web/** --> wb["Build image<br/>--build-arg NEXT_PUBLIC_SITE_URL"] --> wp[Push] --> wd[gcloud run services update<br/>welcomeme-web] --> cdn[Invalidate CDN /*] --> ok2[New revision serves]
```

- **Deploys only swap the image.** Env vars and secrets are never touched by a deploy; they change through `gcloud run services update --update-env-vars` (recorded in [03-secrets-and-env.md](03-secrets-and-env.md)).
- **A bad revision never takes traffic.** If env validation fails or a migration fails, the new revision doesn't become ready and the previous one keeps serving.
- **The CDN is cleared on each web deploy.** Next.js marks prerendered pages `s-maxage=31536000`, so the web build ends by clearing the CDN. Without that, a cached page could reference JS chunks the new image no longer has.
- **No manual seeding.** Every backend start syncs the template catalogue and creates the activation plan if missing (`CatalogueSyncService`), and publishes v1.0 of any legal document that has none (`LegalSeedService`). Prices and legal texts are then owned by the admin panel.

## 5. Identity and access (least privilege)

| Principal | Granted | On |
| :-- | :-- | :-- |
| `welcomeme-backend` | `cloudsql.client` | project |
| | `storage.objectAdmin` | each of the two buckets |
| | `secretmanager.secretAccessor` | each `WELCOMEME_*` secret except the DB root password |
| | `iam.serviceAccountTokenCreator` | itself (V4 signed URLs without a key file) |
| `welcomeme-web` | `run.invoker` | `welcomeme-backend` only |
| `welcomeme-scheduler` | `run.invoker` | `welcomeme-backend` only |
| `welcomeme-deployer` | `run.developer`, `logging.logWriter` | project |
| | `artifactregistry.writer` | repo `cloud-run-source-deploy` |
| | `iam.serviceAccountUser` | the backend and web SAs (to deploy revisions running as them) |
| | custom `welcomemeCdnInvalidator` (`compute.urlMaps.invalidateCache`, `compute.urlMaps.get`, `compute.globalOperations.get`) | project |
| `allUsers` | `run.invoker` | `welcomeme-web` |
| | `storage.legacyObjectReader` | public bucket (read by exact link, no listing) |

No service account has a downloadable key.

## 6. Capacity and limits

| Limit | Value | What raising it needs |
| :-- | :-- | :-- |
| DB connections | 25 on `db-f1-micro` (3 reserved) | Backend max instances × `connection_limit` must stay ≤ 22; for more, move to `db-g1-small` (50) or lower the pool |
| Backend instances | max 3 × concurrency 80 | DB connections above |
| Web instances | max 5 × concurrency 80, min 0 (cold starts) | `--min-instances=1` at launch (about US$10–15/month) |
| Rate limiting | In-memory per instance (Redis off) | Upstash Redis, so limits hold across instances |
| Email | Resend free plan: 100/day, 3,000/month | Paid Resend plan |

## 7. Monthly cost (approximate, before traffic)

| Item | US$/month |
| :-- | :-- |
| Load balancer (2 forwarding rules, inside the first-5 price) | ~18 |
| Cloud SQL `db-f1-micro` + 10 GB SSD + backups | ~10 |
| Cloud Run (min 0) | ~0–5 |
| Secret Manager, Scheduler, Artifact Registry, CDN, buckets | ~1–3 |
| **Total** | **~30–35** |

## 8. Known gaps (tracked)

| Gap | Risk | Plan |
| :-- | :-- | :-- |
| Cloud SQL point-in-time recovery off | Up to 24 h of orders lost on a bad day | Turn on PITR (small extra storage cost) before real payments |
| No Artifact Registry cleanup policy | Images pile up (storage cost) | Keep the last 10 per service |
| No test step in Cloud Build | A failing test can still deploy | Add typecheck + unit tests before the build step |
| Images use `node:20` and run as root | Older runtime, larger blast radius | `node:22`, `USER node` |
| Rate limits in memory | Limits reset per instance | Upstash Redis |
| No alerting policies yet | Payment failures only visible in logs | Phase 13 of the deployment guide |

## 9. Change log

| Date | Change |
| :-- | :-- |
| 2026-11-27 | Project, service accounts, Artifact Registry, Cloud SQL, buckets, secrets; first deploys (pre-launch mode, `.run.app` only); scheduler |
| 2026-11-29 | Push-to-deploy triggers (`welcomeme-backend-deploy`, `welcomeme-web-deploy`) |
| 2026-11-30 | **Not yet deployed (waiting on a push):** checkout no longer reuses a pending order Razorpay doesn't know under the current keys. Found when the first live payment reused test-mode order `WM-000003` and Razorpay's checkout said "Something went wrong". No infrastructure change |
| 2026-11-30 | **Razorpay live.** Website approved by Razorpay. Live Key Id set in `RAZORPAY_KEY_ID`; live key secret (`WELCOMEME_RAZORPAY_KEY_SECRET` v3) and a new random live webhook secret (`WELCOMEME_RAZORPAY_WEBHOOK_SECRET` v2) added and labelled `mode=live`; v2 of the key secret (the Key Id pasted by mistake) disabled. Credentials verified against Razorpay's live API (200). Backend restarted as revision `welcomeme-backend-live-keys-1006` so it loads the new secrets. Live-mode webhook added in the Razorpay dashboard with the same URL and events. Unpaid test-mode orders can't be looked up with live keys: reconciliation logs them as errors and expires them after 72 h |
| 2026-11-30 | Razorpay test-mode webhook moved to `https://welcomeme.in/api/webhooks/razorpay` (events `payment.captured`, `payment.failed`, `refund.processed`). Then the `.run.app` web address was closed: `welcomeme-web` ingress → `internal-and-cloud-load-balancing` (the old URL now returns 404), and `CORS_ORIGINS` / `OAUTH_ALLOWED_REDIRECTS` on `welcomeme-backend` reduced to `welcomeme.in` only (revision 00011). Verified: site, API, invitation subdomain, CORS preflight and the webhook route (400 unsigned) all answer through the load balancer |
| 2026-11-30 | **Not yet deployed (waiting on a push):** the Phulkari "photo in the pattern" option is withdrawn at the owner's request (code, editor picker and CSS removed; `hero.patternMediaId` is dropped from old saved content so it still loads). No infrastructure change |
| 2026-11-30 | Commit `65628a4` deployed: admin dashboard (`/admin` overview, payments, users with per-user timeline, invitations; `modules/analytics`, read-only), the ₹1 payment test at `/test-a-payment` (plan `PAYMENT_TEST` created on boot), the Phulkari "photo in the pattern" option (`hero.patternMediaId`), and application-wide activity and error logging. No migration, no infrastructure or env change |
| 2026-11-30 | **Not yet deployed (waiting on a push):** locked-view emails: follow-up summaries at most every 4 hours (`LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS` default 6 → 4, the owner's choice; not overridden on Cloud Run), stop a week after the event and carry the running total; the total also shows on the dashboard and the pay card. No infrastructure change |
| 2026-11-30 | Commit `d72f59e` deployed by both triggers: migration `platform_settings` (new table + no-delete triggers) applied on production. Brings the mandatory-acceptance switch on `/admin/legal` (off by default, so nobody is affected) and replaces the sign-up/checkout consent checkboxes with "By … you agree" lines. No infrastructure or env change |
| 2026-11-30 | The owner's own invitation `milindshreya.welcomeme.in` created on production through the public API (account `milindvediamazon@gmail.com`). Confirmed the 5-minute `welcomeme-sweeps` job runs payment reconciliation (200 every run) |
| 2026-11-29 | Email via Resend on `welcomeme.in` (verified); own production key in `WELCOMEME_RESEND_API_KEY` v2 |
| 2026-11-29 | Global load balancer, wildcard certificate, `www` and HTTP redirects; DNS live; backend URLs switched to `welcomeme.in`; `TRUST_PROXY_RANGES` gains the load balancer's IP; CDN clear step in the web build with custom role `welcomemeCdnInvalidator` |
| 2026-11-29 | `ADMIN_EMAILS=milindvedi@gmail.com` set on `welcomeme-backend` (revision 00008) ahead of the legal/admin release |
| 2026-11-29 | Commit `1e7796b` deployed — legal/admin release: migration `legal_documents` (versioned legal tables + triggers, price → ₹199 audited), boot-time catalogue sync (no manual re-seed), `/admin` (legal, pricing), public `/terms` `/privacy` `/refund-policy` `/delivery-policy` `/contact`. Razorpay review test account `milindvedi+razorpay@gmail.com` created on production with a published sample invitation (`aarav-meera-wedding-wedding.welcomeme.in`); test-mode checkout verified at ₹199 |
| 2026-11-29 | Commit `a15118f` deployed by both triggers (backend `welcomeme-backend-00007`, web `welcomeme-web-00004`). Migrations `user_status_deleted` and `production_hardening` applied to production: no hard deletes (trigger), audit log, CHECK constraints, order snapshots. The web build's CDN-clear step ran successfully. **Template re-seed pending** (production still lists the 3 retired `*-classic` templates) |
| 2026-12-04 | Google sign-in turned on: OAuth web client created in `welcomeme-prod` (Google Auth Platform, published), secret `WELCOMEME_GOOGLE_CLIENT_SECRET` v1 (backend SA has accessor), env `GOOGLE_OAUTH_ENABLED=true`, `GOOGLE_CLIENT_ID`, `GOOGLE_CALLBACK_URL` on `welcomeme-backend` (revision 00017). Verified: `/api/auth/methods` reports `google: true` and `/api/auth/google/start` redirects to Google with the right redirect URI |
| 2026-12-04 | Live Razorpay webhook verified: ₹1 test order WM-000005 settled by `payment.captured` (signature accepted, `via=webhook`); the checkout verify 15 s later found it already paid. Webhook secret `WELCOMEME_RAZORPAY_WEBHOOK_SECRET` v3 matches the dashboard |
| 2026-12-06 | Free preview lengthened from 40 minutes to 2 hours: env `TRIAL_DURATION_MINUTES=120` on `welcomeme-backend` (revision 00021); code default changed to match. Verified: `/api/activation/plan` reports `trialMinutes: 120`. Sites already in their trial keep the end time they were given at publish |
| 2026-12-06 | Cloud Text-to-Speech API enabled (`texttospeech.googleapis.com`) for the marketing video's voiceover (`video/scripts/voiceover.cjs`, run by hand with the owner's gcloud login; nothing in the running services uses it). Billed per character under "Cloud Text-to-Speech API" |
