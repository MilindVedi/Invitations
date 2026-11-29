# Deploying WelcomeMe to Google Cloud

The same deployment model as JSMF — Cloud Build → Artifact Registry → Cloud Run, a private API reachable only through the web service and Cloud Scheduler — plus one addition: a load balancer for wildcard subdomains (Phase 11).

> **AGENTS.md applies:** never delete cloud resources without asking first. Run every command as the `milindvedi@gmail.com` account.

**WelcomeMe has its own project, `welcomeme-prod`** (project number `953192897249`, in the `milindvedi-org` organization next to JSMF's Production, same billing account), so that the Google sign-in consent screen shows WelcomeMe's name rather than JSMF's — that screen is per project. Resource names keep their `welcomeme-` / `WELCOMEME_` prefixes anyway.

> **The domain is `welcomeme.in`** (GoDaddy, DNS at GoDaddy). Nothing in the code hard-codes it; it is all configuration (`ROOT_DOMAIN`, `APP_URL`, `PUBLISHED_SITE_URL_PATTERN`, `NEXT_PUBLIC_SITE_URL`, `MAIL_FROM`, …).

### Already provisioned (27 Nov 2026)

| Phase | What exists in `welcomeme-prod` |
| :-- | :-- |
| 1 | APIs: Run, Cloud SQL Admin, Secret Manager, Artifact Registry, Cloud Build, Scheduler, IAM, IAM Credentials, Storage, Compute, Certificate Manager. |
| 2 | Service accounts `welcomeme-backend`, `welcomeme-web`, `welcomeme-scheduler`, and `welcomeme-deployer` (Cloud Build; see Phase 9). |
| 3 | Artifact Registry `cloud-run-source-deploy` (asia-south1). |
| 4 | Cloud SQL `welcomeme-postgres` (Postgres 16, `db-f1-micro`, asia-south1, daily backups ×7, encrypted-only, deletion protection), database `welcomeme`, user `welcomeme`; backend SA has `cloudsql.client`. |
| 5 | Buckets `welcomeme-private-953192897249` (public access prevented) and `welcomeme-public-953192897249` (readable by exact link, not listable), with the grants below. |
| 6 | Secrets `WELCOMEME_DATABASE_URL`, `WELCOMEME_JWT_PRIVATE_KEY_BASE64`, `WELCOMEME_JWT_PUBLIC_KEY_BASE64`, `WELCOMEME_OAUTH_STATE_SECRET`, `WELCOMEME_STORAGE_SIGNING_SECRET`, `WELCOMEME_RAZORPAY_KEY_SECRET` and `WELCOMEME_RAZORPAY_WEBHOOK_SECRET` (both **test mode** for now, labelled `mode=test`; key id `rzp_test_U5BvzOU9D462K0` is `RAZORPAY_KEY_ID`) — each readable by the backend SA only — and `WELCOMEME_DB_ROOT_PASSWORD` (the `postgres` admin password; nobody but project owners can read it). |
| 7–8 | **Deployed, pre-launch mode**: `welcomeme-backend` (private) and `welcomeme-web` (public, min instances 0) at **https://welcomeme-web-953192897249.asia-south1.run.app**. Email is real: `MAIL_DRIVER=resend`, `MAIL_FROM=WelcomeMe <no-reply@welcomeme.in>` (domain verified in Resend 2026-11-29), `WELCOMEME_RESEND_API_KEY` v2 = WelcomeMe's own production key (v1 was a copy of JSMF's). Locally `backend/.env` uses the separate dev key. Google sign-in off, Razorpay test keys. Database migrated and seeded. |
| 9 | Images build and push as `welcomeme-deployer` (verified). Triggers wait on the GitHub connection (step 1 of Phase 9). |
| 10 | Scheduler job `welcomeme-sweeps` (every 5 min, OIDC as `welcomeme-scheduler`). |
| 11 | **Load balancer (2026-11-29)**: global IP `welcomeme-ip` = **34.149.164.109**, serverless NEG `welcomeme-web-neg` → backend service `welcomeme-web-bes` (Cloud CDN, cache mode `USE_ORIGIN_HEADERS`) → URL map `welcomeme-urlmap` (`www.welcomeme.in` → 301 to `welcomeme.in`), wildcard certificate `welcomeme-cert` (`welcomeme.in`, `*.welcomeme.in`, DNS authorisation `welcomeme-dns-auth`) in map `welcomeme-cert-map`, HTTPS proxy/rule `welcomeme-https-proxy`/`welcomeme-https`, HTTP→HTTPS redirect `welcomeme-http-redirect`/`welcomeme-http-proxy`/`welcomeme-http`. Web has `ROOT_DOMAIN=welcomeme.in`. **Live**: DNS records added, certificate active, backend URL variables switched to `welcomeme.in` (the `.run.app` origin is still allowed in `CORS_ORIGINS`/`OAUTH_ALLOWED_REDIRECTS` until ingress is locked), `TRUST_PROXY_RANGES` includes `34.149.164.109/32`. The deployer has the custom role `welcomemeCdnInvalidator` for the web build's cache-clear step. Not yet: Razorpay webhook on the new domain, then web ingress locked to the LB. |

**Waiting on you:** the three GoDaddy DNS records in Phase 11; then the Google OAuth client (Phase 10) and the Razorpay webhook.

**Reading a sign-up code in pre-launch mode:** Console → Logging → `resource.labels.service_name="welcomeme-backend"` and search for the email address, or:

```powershell
gcloud logging read 'resource.labels.service_name="welcomeme-backend" AND jsonPayload.message:"you@example.com"' --freshness=15m --limit=1 --format="value(jsonPayload.message)"
```

**Razorpay test webhook** (Razorpay dashboard in **Test mode** → Settings → Webhooks → Add): URL `https://welcomeme-web-953192897249.asia-south1.run.app/api/webhooks/razorpay`, events `payment.captured`, `payment.failed`, `refund.processed`, secret = `gcloud secrets versions access latest --secret=WELCOMEME_RAZORPAY_WEBHOOK_SECRET`. (Without it, payments still settle through the page's verify call and the reconciliation sweep.)

**At launch** (domain bought, email provider ready): set the URL variables and `ROOT_DOMAIN` (Phase 11), `MAIL_DRIVER=resend|msg91` + its key and `MAIL_FROM`, remove `MAIL_LOG_IN_PRODUCTION`, turn Google sign-in on, `--min-instances=1` on web, and switch Razorpay to live keys.

**Going live with Razorpay** (after the website is approved) — new secret versions, no rebuild:

```powershell
# Live key secret and the live-mode webhook's secret (test and live webhooks are configured separately in Razorpay)
gcloud secrets versions add WELCOMEME_RAZORPAY_KEY_SECRET     --data-file=<file holding the live key secret>
gcloud secrets versions add WELCOMEME_RAZORPAY_WEBHOOK_SECRET --data-file=<file holding the live webhook secret>
gcloud secrets update WELCOMEME_RAZORPAY_KEY_SECRET --update-labels=mode=live
gcloud run services update welcomeme-backend --region=$REGION --update-env-vars=RAZORPAY_KEY_ID=rzp_live_...
```

The `update` rolls out a new revision, which reads `:latest` of each secret — so the key id and secret switch together.

```powershell
$PROJECT_ID = "welcomeme-prod"
$REGION     = "asia-south1"
$PROJECT_NUMBER = (gcloud projects describe $PROJECT_ID --format="value(projectNumber)")   # 953192897249
gcloud config set account milindvedi@gmail.com
gcloud config set project $PROJECT_ID
```

---

## Phase 1 — APIs

```powershell
gcloud services enable run.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com `
  sqladmin.googleapis.com cloudbuild.googleapis.com cloudscheduler.googleapis.com `
  compute.googleapis.com certificatemanager.googleapis.com iamcredentials.googleapis.com
```

## Phase 2 — Service accounts

```powershell
gcloud iam service-accounts create welcomeme-backend   --display-name="WelcomeMe API (Cloud Run)"
gcloud iam service-accounts create welcomeme-web       --display-name="WelcomeMe web (Cloud Run)"
gcloud iam service-accounts create welcomeme-scheduler --display-name="WelcomeMe Cloud Scheduler"
gcloud iam service-accounts create welcomeme-deployer  --display-name="WelcomeMe Cloud Build deployer"

$BACKEND_SA   = "welcomeme-backend@$PROJECT_ID.iam.gserviceaccount.com"
$WEB_SA       = "welcomeme-web@$PROJECT_ID.iam.gserviceaccount.com"
$SCHEDULER_SA = "welcomeme-scheduler@$PROJECT_ID.iam.gserviceaccount.com"
$DEPLOYER_SA  = "welcomeme-deployer@$PROJECT_ID.iam.gserviceaccount.com"
```

The backend's SA gets bucket and secret access below; the web SA gets nothing except permission to invoke the backend (Phase 8); the deployer gets only what rolling out an image needs (Phase 9).

## Phase 3 — Artifact Registry

```powershell
gcloud artifacts repositories create cloud-run-source-deploy --repository-format=docker --location=$REGION
```

## Phase 4 — Database

WelcomeMe's own Cloud SQL instance — the smallest tier, otherwise configured like JSMF's `jsmf-postgres` (about US$9–10/month):

```powershell
gcloud sql instances create welcomeme-postgres --database-version=POSTGRES_16 --region=$REGION `
  --edition=enterprise --tier=db-f1-micro --availability-type=zonal --storage-type=SSD --storage-size=10 `
  --storage-auto-increase --backup --backup-start-time=13:00 --retained-backups-count=7 `
  --ssl-mode=ENCRYPTED_ONLY --database-flags=cloudsql.iam_authentication=on --deletion-protection `
  --maintenance-window-day=SUN --maintenance-window-hour=0 --root-password="<random>"
gcloud sql databases create welcomeme --instance=welcomeme-postgres
gcloud sql users create welcomeme --instance=welcomeme-postgres --password="<random>"
gcloud projects add-iam-policy-binding $PROJECT_ID --member="serviceAccount:$BACKEND_SA" --role=roles/cloudsql.client
```

`DATABASE_URL` = `postgresql://welcomeme:<password>@localhost/welcomeme?host=/cloudsql/welcomeme-prod:asia-south1:welcomeme-postgres&connection_limit=5` (the `localhost` is required by Prisma's URL parser; the socket in `host=` is what connects).

Migrations run automatically on every backend start (`docker-entrypoint.sh` → `prisma migrate deploy`).

**Cap connections per instance.** Every Cloud Run instance opens its own Prisma pool (by default about `cpus * 2 + 1`), and `db-f1-micro` allows only 25 connections in total (3 reserved for admins). `connection_limit=5` with `--max-instances=3` uses at most 15. Raising max-instances means lowering `connection_limit` or moving to `db-g1-small` (50 connections).

To connect from your machine (migrations by hand, seeding, a look at the data): `gcloud sql connect welcomeme-postgres --user=welcomeme --database=welcomeme`, or the [Cloud SQL Auth Proxy](https://cloud.google.com/sql/docs/postgres/sql-proxy) with `--port 5436`.

## Phase 5 — Storage buckets

Two buckets, as in JSMF: visibility is a property of the bucket.

```powershell
$SUFFIX = $PROJECT_NUMBER   # bucket names are global
gcloud storage buckets create gs://welcomeme-private-$SUFFIX --location=$REGION --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets create gs://welcomeme-public-$SUFFIX  --location=$REGION --uniform-bucket-level-access

# Open by exact link, but no listing (NOT objectViewer, which allows listing every photo).
gcloud storage buckets add-iam-policy-binding gs://welcomeme-public-$SUFFIX --member=allUsers --role=roles/storage.legacyObjectReader

foreach ($b in "welcomeme-private-$SUFFIX","welcomeme-public-$SUFFIX") {
  gcloud storage buckets add-iam-policy-binding gs://$b --member="serviceAccount:$BACKEND_SA" --role=roles/storage.objectAdmin
}
# Signing V4 URLs without a key file goes through IAM signBlob — the grant that gets missed.
gcloud iam service-accounts add-iam-policy-binding $BACKEND_SA --member="serviceAccount:$BACKEND_SA" --role=roles/iam.serviceAccountTokenCreator
```

No CORS rule is needed: photos upload through the API, not straight to the bucket.

## Phase 6 — Secrets

Names are prefixed (a leftover from when WelcomeMe might have shared JSMF's project — harmless, and they say whose they are). The first five below already exist; the rest are created once you have the accounts (Phase 10).

```powershell
cd backend; npm run keys:generate     # prints JWT keys + random secrets

"<database url>"      | gcloud secrets create WELCOMEME_DATABASE_URL          --data-file=-
"<private b64>"       | gcloud secrets create WELCOMEME_JWT_PRIVATE_KEY_BASE64 --data-file=-
"<public b64>"        | gcloud secrets create WELCOMEME_JWT_PUBLIC_KEY_BASE64  --data-file=-
"<random>"            | gcloud secrets create WELCOMEME_OAUTH_STATE_SECRET     --data-file=-
"<random>"            | gcloud secrets create WELCOMEME_STORAGE_SIGNING_SECRET --data-file=-
"<GOCSPX-...>"        | gcloud secrets create WELCOMEME_GOOGLE_CLIENT_SECRET   --data-file=-
"<rzp key secret>"    | gcloud secrets create WELCOMEME_RAZORPAY_KEY_SECRET    --data-file=-
"<rzp webhook secret>"| gcloud secrets create WELCOMEME_RAZORPAY_WEBHOOK_SECRET --data-file=-
"<re_...>"            | gcloud secrets create WELCOMEME_RESEND_API_KEY         --data-file=-
"<msg91 auth key>"    | gcloud secrets create WELCOMEME_MSG91_AUTH_KEY         --data-file=-

# Per secret, not project-wide, so the backend SA reads only its own secrets.
foreach ($s in (gcloud secrets list --filter="name~WELCOMEME_" --format="value(name)")) {
  gcloud secrets add-iam-policy-binding $s --member="serviceAccount:$BACKEND_SA" --role=roles/secretmanager.secretAccessor
}
```

(Echoing secrets into a pipe leaves them in shell history — prefer `--data-file=path` from a temp file you delete.)

## Phase 7 — First deploy: backend (private)

Build once by hand; after this the trigger (Phase 9) rolls out new images.

```powershell
gcloud builds submit backend --tag "$REGION-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/welcomeme-backend:initial"

gcloud run deploy welcomeme-backend `
  --image="$REGION-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/welcomeme-backend:initial" `
  --region=$REGION --service-account=$BACKEND_SA `
  --no-allow-unauthenticated `
  --port=4100 --memory=512Mi --cpu=1 --min-instances=0 --max-instances=3 `
  --add-cloudsql-instances="welcomeme-prod:asia-south1:welcomeme-postgres" `
  --set-env-vars="NODE_ENV=production,STORAGE_DRIVER=gcs,GCS_PRIVATE_BUCKET=welcomeme-private-$SUFFIX,GCS_PUBLIC_BUCKET=welcomeme-public-$SUFFIX,MAIL_DRIVER=resend,MAIL_FROM=WelcomeMe <no-reply@welcomeme.in>,MAIL_REPLY_TO=milindvedi@gmail.com,MSG91_EMAIL_TEMPLATE_ID=<msg91 template id>,PAYMENT_DRIVER=razorpay,SWEEP_TRIGGER=http,GOOGLE_OAUTH_ENABLED=true,GOOGLE_CLIENT_ID=<client id>,RAZORPAY_KEY_ID=<rzp key id>" `
  --set-secrets="DATABASE_URL=WELCOMEME_DATABASE_URL:latest,JWT_PRIVATE_KEY_BASE64=WELCOMEME_JWT_PRIVATE_KEY_BASE64:latest,JWT_PUBLIC_KEY_BASE64=WELCOMEME_JWT_PUBLIC_KEY_BASE64:latest,OAUTH_STATE_SECRET=WELCOMEME_OAUTH_STATE_SECRET:latest,STORAGE_SIGNING_SECRET=WELCOMEME_STORAGE_SIGNING_SECRET:latest,GOOGLE_CLIENT_SECRET=WELCOMEME_GOOGLE_CLIENT_SECRET:latest,RAZORPAY_KEY_SECRET=WELCOMEME_RAZORPAY_KEY_SECRET:latest,RAZORPAY_WEBHOOK_SECRET=WELCOMEME_RAZORPAY_WEBHOOK_SECRET:latest,RESEND_API_KEY=WELCOMEME_RESEND_API_KEY:latest,MSG91_AUTH_KEY=WELCOMEME_MSG91_AUTH_KEY:latest"
```

Then set the URL-shaped variables once the domain is known (Phase 10–11) — see [03-secrets-and-env.md](03-secrets-and-env.md) for the full list (`APP_URL`, `PUBLISHED_SITE_URL_PATTERN`, `GOOGLE_CALLBACK_URL`, `OAUTH_ALLOWED_REDIRECTS`, `MAIL_FROM`, `APP_PUBLIC_URL`, `CORS_ORIGINS`).

Production refuses to boot with the development drivers (`log` mail, `stub` payments, `local` storage) or the placeholder `MAIL_FROM`, so a misconfigured revision fails to start and the previous one keeps serving. `--no-allow-unauthenticated` is what makes it private: only identities granted `roles/run.invoker` get past Cloud Run.

## Phase 8 — First deploy: web

```powershell
gcloud builds submit web --tag "$REGION-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/welcomeme-web:initial"
$BACKEND_URL = (gcloud run services describe welcomeme-backend --region=$REGION --format="value(status.url)")

gcloud run deploy welcomeme-web `
  --image="$REGION-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/welcomeme-web:initial" `
  --region=$REGION --service-account=$WEB_SA --allow-unauthenticated `
  --port=3100 --memory=512Mi --cpu=1 --min-instances=1 --max-instances=5 `
  --set-env-vars="BACKEND_API_URL=$BACKEND_URL,ROOT_DOMAIN=welcomeme.in"

# The web service — and only it — may call the API.
gcloud run services add-iam-policy-binding welcomeme-backend --region=$REGION `
  --member="serviceAccount:$WEB_SA" --role=roles/run.invoker
```

`--min-instances=1` on the web service (≈ US$5–10/month, billed at the idle rate) keeps one instance warm, so the first guest after a quiet spell does not wait 1–3 s for a cold start — guests open an invitation once and judge it instantly. The backend can stay at 0: a cold backend costs ~1 s once, and Cloud Scheduler wakes it every 5 minutes anyway. Set `--min-instances=0` on web too if cost matters more than first-load speed.

`NEXT_PUBLIC_SITE_URL` is build-time: the Dockerfile defaults it to `https://welcomeme.in` and `deploy/cloudbuild/web.cloudbuild.yaml` passes `_SITE_URL` as a `--build-arg`. It only affects metadata URLs and the templates' "made with" link.

## Phase 9 — Cloud Build triggers (deploy on push to `main`)

As in JSMF: a push to `main` rebuilds and redeploys **only the app whose files changed** — `backend/**` → `welcomeme-backend`, `web/**` → `welcomeme-web` (each pipeline file also triggers its own app). Same trigger type as JSMF's (Cloud Build GitHub App, global region).

**1. Connect the repo (once, in the browser — it needs your GitHub sign-in):** Console → project `welcomeme-prod` → Cloud Build → Triggers (region **global**) → **Connect repository** → GitHub (Cloud Build GitHub App) → authenticate → if `MilindVedi/Invitations` is not listed, "Edit repositories on GitHub" and give the app access to it (it is already installed for JSMF) → select it → Connect → **Done** (don't create a trigger there).

**2. Create the triggers:**

```powershell
foreach ($svc in "backend","web") {
  gcloud builds triggers create github --name="welcomeme-$svc-deploy" `
    --repo-owner=MilindVedi --repo-name=Invitations --branch-pattern='^main$' `
    --build-config="deploy/cloudbuild/$svc.cloudbuild.yaml" `
    --included-files="$svc/**,deploy/cloudbuild/$svc.cloudbuild.yaml" `
    --service-account="projects/$PROJECT_ID/serviceAccounts/$DEPLOYER_SA"
}
```

Run one by hand to check: `gcloud builds triggers run welcomeme-web-deploy --branch=main`.

The triggers run as `welcomeme-deployer`, not the default Compute Engine account JSMF uses (which a new project creates with project-wide Editor). Its grants — already made:

```powershell
gcloud projects add-iam-policy-binding $PROJECT_ID --member="serviceAccount:$DEPLOYER_SA" --role=roles/run.developer
gcloud projects add-iam-policy-binding $PROJECT_ID --member="serviceAccount:$DEPLOYER_SA" --role=roles/logging.logWriter
gcloud artifacts repositories add-iam-policy-binding cloud-run-source-deploy --location=$REGION `
  --member="serviceAccount:$DEPLOYER_SA" --role=roles/artifactregistry.writer
foreach ($sa in $BACKEND_SA,$WEB_SA) {   # to roll out revisions that run as them
  gcloud iam service-accounts add-iam-policy-binding $sa --member="serviceAccount:$DEPLOYER_SA" --role=roles/iam.serviceAccountUser
}
```

The triggers only roll out images — env vars and secrets stay as set in Phases 7–8.

## Phase 10 — Seed, scheduler, external services

**Seed** (plan + templates; safe to re-run). Since 2026-11-29 the API does this itself on every start (`CatalogueSyncService`) and publishes v1.0 of the legal documents (`LegalSeedService`), so this step is only for a database no API has started against:

```powershell
cd backend; $env:DATABASE_URL="<production url>"; npm run db:seed; Remove-Item Env:DATABASE_URL
```

Set the real price first: `SEED_ACTIVATION_PRICE_MINOR` (paise) only applies when the plan row is created; afterwards change `plans.amount_minor` directly.

**Cloud Scheduler** — reconciliation + owner emails, every 5 minutes:

```powershell
gcloud run services add-iam-policy-binding welcomeme-backend --region=$REGION `
  --member="serviceAccount:$SCHEDULER_SA" --role=roles/run.invoker

gcloud scheduler jobs create http welcomeme-sweeps --location=$REGION --schedule="*/5 * * * *" `
  --uri="$BACKEND_URL/api/internal/sweeps" --http-method=POST `
  --oidc-service-account-email=$SCHEDULER_SA --oidc-token-audience=$BACKEND_URL --attempt-deadline=300s
```

It answers 200 even when a sweep is skipped; judge health from the logs (`Reconciliation:` lines, `notify.*` activities).

**Google sign-in** — in the `welcomeme-prod` project (Console → Google Auth Platform), so the consent screen is WelcomeMe's:
- Branding: app name "WelcomeMe", logo, support email; authorised domain `welcomeme.in`. Then **Publish** the app (Audience → In production) — in Testing mode only listed test users can sign in. Asking only for `openid email profile` needs no Google verification review.
- Clients → Create → Web application:
  - Authorised JavaScript origins: `https://welcomeme.in`
  - Authorised redirect URI: `https://welcomeme.in/api/auth/google/callback` (= `GOOGLE_CALLBACK_URL`)
- Client id → `GOOGLE_CLIENT_ID` (env); client secret → `WELCOMEME_GOOGLE_CLIENT_SECRET` (secret).

**Razorpay** → Settings → Webhooks: URL `https://welcomeme.in/api/webhooks/razorpay`, events `payment.captured`, `payment.failed`, `refund.processed`; the secret you set here is `WELCOMEME_RAZORPAY_WEBHOOK_SECRET`. JSMF's `docs/pdf-platform/03-razorpay-testing-and-go-live.md` checklist applies unchanged — test keys work before the website is approved, so the whole flow can be tried on test mode first. If WelcomeMe ends up on the **same Razorpay account** as JSMF, each app's webhook also receives the other's events; both apps recognise and ignore orders that aren't theirs (see [../02-architecture.md](../02-architecture.md#activation-payment)), so this is safe.

**Email — Resend and/or MSG91, switchable as in JSMF.** Set up both so you can flip between them:
- Resend: verify `welcomeme.in` (SPF + DKIM records in GoDaddy DNS); secret `WELCOMEME_RESEND_API_KEY`.
- MSG91: verify the domain under Email → Domains; create one template with subject `WelcomeMe - {{subject}}` and body `{{body}}`; secret `WELCOMEME_MSG91_AUTH_KEY`, env `MSG91_EMAIL_TEMPLATE_ID`.
- `MAIL_FROM="WelcomeMe <no-reply@welcomeme.in>"`.

Switch with one variable, no rebuild:

```powershell
gcloud run services update welcomeme-backend --region=$REGION --update-env-vars=MAIL_DRIVER=msg91   # or resend
```

The env validation refuses to boot if the selected driver's keys are missing, so a bad switch fails the new revision and the old one keeps serving.

## Phase 11 — Domain and wildcard subdomains (load balancer)

Why a load balancer and not Firebase Hosting: [../02-architecture.md](../02-architecture.md#wildcard-subdomains--the-one-hosting-difference-from-jsmf).

```powershell
gcloud services enable compute.googleapis.com certificatemanager.googleapis.com

# 1. A global IP
gcloud compute addresses create welcomeme-ip --global
$IP = (gcloud compute addresses describe welcomeme-ip --global --format="value(address)")

# 2. Serverless NEG → backend service (with Cloud CDN) → URL map
gcloud compute network-endpoint-groups create welcomeme-web-neg --region=$REGION `
  --network-endpoint-type=serverless --cloud-run-service=welcomeme-web
gcloud compute backend-services create welcomeme-web-bes --global --load-balancing-scheme=EXTERNAL_MANAGED --enable-cdn
gcloud compute backend-services add-backend welcomeme-web-bes --global `
  --network-endpoint-group=welcomeme-web-neg --network-endpoint-group-region=$REGION
gcloud compute url-maps create welcomeme-urlmap --default-service=welcomeme-web-bes --global

# 3. Wildcard certificate (DNS authorisation — works for *.welcomeme.in)
gcloud certificate-manager dns-authorizations create welcomeme-dns-auth --domain=welcomeme.in
gcloud certificate-manager dns-authorizations describe welcomeme-dns-auth   # → add the CNAME it shows at your DNS provider
gcloud certificate-manager certificates create welcomeme-cert `
  --domains="welcomeme.in,*.welcomeme.in" --dns-authorizations=welcomeme-dns-auth
gcloud certificate-manager maps create welcomeme-cert-map
gcloud certificate-manager maps entries create welcomeme-apex     --map=welcomeme-cert-map --certificates=welcomeme-cert --hostname="welcomeme.in"
gcloud certificate-manager maps entries create welcomeme-wildcard --map=welcomeme-cert-map --certificates=welcomeme-cert --hostname="*.welcomeme.in"

# 4. HTTPS front end
gcloud compute target-https-proxies create welcomeme-https-proxy --url-map=welcomeme-urlmap --certificate-map=welcomeme-cert-map --global
gcloud compute forwarding-rules create welcomeme-https --global --load-balancing-scheme=EXTERNAL_MANAGED `
  --address=welcomeme-ip --target-https-proxy=welcomeme-https-proxy --ports=443
```

**HTTP → HTTPS redirect:** create a second URL map whose default is a `httpsRedirect` (Console: Load balancing → the LB → "Create HTTP-to-HTTPS redirect"), a target HTTP proxy for it, and a forwarding rule on port 80 using the same IP.

**DNS at GoDaddy** (welcomeme.in → DNS → Manage DNS). Delete GoDaddy's two parking `A @` records (`3.33.130.190`, `15.197.148.33`), keep `CNAME www → @`, and add:

| Type | Name | Value |
| :-- | :-- | :-- |
| A | `@` | `34.149.164.109` |
| A | `*` | `34.149.164.109` |
| CNAME | `_acme-challenge` | `a8fd5aee-9ee2-4904-b800-31c19501d002.12.authorize.certificatemanager.goog` |

Leave Resend's records (`send`, `resend._domainkey`, `_dmarc`) as they are. The certificate turns ACTIVE once the CNAME resolves (minutes to an hour): `gcloud certificate-manager certificates describe welcomeme-cert`.

**Then:**

```powershell
gcloud run services update welcomeme-backend --region=$REGION --update-env-vars=`
"APP_PUBLIC_URL=https://welcomeme.in/api,APP_URL=https://welcomeme.in,PUBLISHED_SITE_URL_PATTERN=https://{slug}.welcomeme.in,GOOGLE_CALLBACK_URL=https://welcomeme.in/api/auth/google/callback,OAUTH_ALLOWED_REDIRECTS=https://welcomeme.in/auth/callback,CORS_ORIGINS=https://welcomeme.in,MAIL_FROM=WelcomeMe <no-reply@welcomeme.in>,MAIL_REPLY_TO=milindvedi@gmail.com"
```

Once the Razorpay webhook points at `https://welcomeme.in/api/webhooks/razorpay`, close the `.run.app` door so all traffic comes through the load balancer:

```powershell
gcloud run services update welcomeme-web --region=$REGION --ingress=internal-and-cloud-load-balancing
```

**Cloud CDN.** Published pages and `/api/public/sites/:slug` are sent `no-store` (a site can lock, activate or be republished at any second), so the CDN only caches what is safe: `_next/static/*` (immutable, a year) and photos in the public bucket. If page load ever needs caching, add a short CDN TTL with on-publish invalidation rather than a blind TTL. Next marks prerendered pages (home, `/create`, `/dashboard`) `s-maxage=31536000`; today Cloud CDN does not store them because of Next's `Vary: rsc, …`, and the web build's last step clears the whole cache anyway (`gcloud compute url-maps invalidate-cdn-cache welcomeme-urlmap --path="/*" --global`), so a deploy never serves old HTML that points at removed JS chunks.

**Interim, without the LB:** map only `welcomeme.in` (Firebase Hosting rewrite to `welcomeme-web`, exactly as JSMF does) and set `PUBLISHED_SITE_URL_PATTERN=https://welcomeme.in/s/{slug}`. Everything works; addresses are paths instead of subdomains.

## Phase 12 — Verify

1. `https://welcomeme.in/api/health` → `{"status":"ok","database":"up"}`; the backend's `.run.app` URL directly → 403.
2. `https://welcomeme.in/api/health/client-ip` shows **your** IP, and `-H "X-Forwarded-For: 1.2.3.4"` does not change it. If it shows the load balancer's IP (`34.149.164.109`) or another Google address, add it to `TRUST_PROXY_RANGES` (JSMF Phase 9.1 explains why it is a list, not a hop count). Verified 2026-11-29 after adding `34.149.164.109/32`.
3. `https://welcomeme.in/api/internal/sweeps` (POST) → 404.
4. Sign up with email (code arrives), sign in with Google, create a site, upload a photo, publish, open `https://<slug>.welcomeme.in`, share the link in WhatsApp (preview shows title/photo).
5. Activate with Razorpay **test** keys; confirm the receipt email and that the site stays visible after the trial.
6. Set `TRIAL_DURATION_MINUTES=2` on a test deployment to watch a site lock and the locked-visit email arrive.

## Phase 13 — Payment alerts (as JSMF)

The backend logs the same activity names JSMF alerts on, so JSMF's approach (`scripts/gcp/setup-monitoring.ps1` + `scripts/gcp/monitoring/policies/*.json` in the JSMF repo: one email channel, one log-match policy per activity) carries over with `service_name="welcomeme-backend"`:

| Activity | Means | Severity |
| :-- | :-- | :-- |
| `checkout.provider_error` | Razorpay refused to create an order — usually wrong or rotated keys. Nobody can pay. | critical |
| `webhook.failed` | A verified webhook threw; Razorpay will redeliver, reconciliation will retry, but a repeat means something is broken. Check `payment_webhook_events.error`. | critical |
| `payment.amount_mismatch` | A capture didn't match the order's amount — nothing was activated. | critical |
| `payment.duplicate_activation` | A site was paid for twice (two tabs). Refund the later order from the Razorpay dashboard. | warning |
