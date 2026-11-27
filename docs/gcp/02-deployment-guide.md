# Deploying WelcomeMe to Google Cloud

The same deployment model as JSMF — Cloud Build → Artifact Registry → Cloud Run, a private API reachable only through the web service and Cloud Scheduler — plus one addition: a load balancer for wildcard subdomains (Phase 11).

> **AGENTS.md applies:** never delete cloud resources without asking first. If you deploy into the **same project as JSMF**, every WelcomeMe resource below is prefixed `welcomeme-` / `WELCOMEME_` so nothing collides with or touches JSMF's, and WelcomeMe gets its **own service accounts** — JSMF's frontends must not be able to call WelcomeMe's API, and vice versa.

```powershell
$PROJECT_ID = "YOUR_PROJECT_ID"      # JSMF's project, or a new one
$REGION     = "asia-south1"
$PROJECT_NUMBER = (gcloud projects describe $PROJECT_ID --format="value(projectNumber)")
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

$BACKEND_SA   = "welcomeme-backend@$PROJECT_ID.iam.gserviceaccount.com"
$WEB_SA       = "welcomeme-web@$PROJECT_ID.iam.gserviceaccount.com"
$SCHEDULER_SA = "welcomeme-scheduler@$PROJECT_ID.iam.gserviceaccount.com"
```

The backend's SA gets bucket and secret access below; the web SA gets nothing except permission to invoke the backend (Phase 7).

## Phase 3 — Artifact Registry

Reuse JSMF's `cloud-run-source-deploy` repository if in the same project; otherwise:

```powershell
gcloud artifacts repositories create cloud-run-source-deploy --repository-format=docker --location=$REGION
```

## Phase 4 — Database

**Option A — Cloud SQL.** A separate database (and user) on JSMF's existing instance costs nothing extra:

```powershell
gcloud sql databases create welcomeme --instance=<instance>
gcloud sql users create welcomeme --instance=<instance> --password="<strong password>"
gcloud projects add-iam-policy-binding $PROJECT_ID --member="serviceAccount:$BACKEND_SA" --role=roles/cloudsql.client
```

`DATABASE_URL` = `postgresql://welcomeme:<password>@localhost/welcomeme?host=/cloudsql/<project>:<region>:<instance>` (the `localhost` is required by Prisma's URL parser; the socket in `host=` is what connects).

**Option B — Neon** (free tier): create a project, copy the pooled connection string with `sslmode=require`.

Migrations run automatically on every backend start (`docker-entrypoint.sh` → `prisma migrate deploy`).

**Cap connections per instance.** Every Cloud Run instance opens its own Prisma pool (by default about `cpus * 2 + 1`), and a small Cloud SQL tier allows only ~25 connections in total — shared with JSMF if it is the same instance. Add `connection_limit` to the URL so `max-instances × connection_limit` stays well under the server's limit: with `--max-instances=3`, `&connection_limit=5` uses at most 15.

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

Names are prefixed so they cannot collide with JSMF's (`DATABASE_URL`, `JWT_*` … already exist there).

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
  --add-cloudsql-instances="<project>:<region>:<instance>" `
  --set-env-vars="NODE_ENV=production,STORAGE_DRIVER=gcs,GCS_PRIVATE_BUCKET=welcomeme-private-$SUFFIX,GCS_PUBLIC_BUCKET=welcomeme-public-$SUFFIX,MAIL_DRIVER=resend,MSG91_EMAIL_TEMPLATE_ID=<msg91 template id>,PAYMENT_DRIVER=razorpay,SWEEP_TRIGGER=http,GOOGLE_OAUTH_ENABLED=true,GOOGLE_CLIENT_ID=<client id>,RAZORPAY_KEY_ID=<rzp key id>" `
  --set-secrets="DATABASE_URL=WELCOMEME_DATABASE_URL:latest,JWT_PRIVATE_KEY_BASE64=WELCOMEME_JWT_PRIVATE_KEY_BASE64:latest,JWT_PUBLIC_KEY_BASE64=WELCOMEME_JWT_PUBLIC_KEY_BASE64:latest,OAUTH_STATE_SECRET=WELCOMEME_OAUTH_STATE_SECRET:latest,STORAGE_SIGNING_SECRET=WELCOMEME_STORAGE_SIGNING_SECRET:latest,GOOGLE_CLIENT_SECRET=WELCOMEME_GOOGLE_CLIENT_SECRET:latest,RAZORPAY_KEY_SECRET=WELCOMEME_RAZORPAY_KEY_SECRET:latest,RAZORPAY_WEBHOOK_SECRET=WELCOMEME_RAZORPAY_WEBHOOK_SECRET:latest,RESEND_API_KEY=WELCOMEME_RESEND_API_KEY:latest,MSG91_AUTH_KEY=WELCOMEME_MSG91_AUTH_KEY:latest"
```

Then set the URL-shaped variables once the domain is known (Phase 10–11) — see [03-secrets-and-env.md](03-secrets-and-env.md) for the full list (`APP_URL`, `PUBLISHED_SITE_URL_PATTERN`, `GOOGLE_CALLBACK_URL`, `OAUTH_ALLOWED_REDIRECTS`, `MAIL_FROM`, `APP_PUBLIC_URL`, `CORS_ORIGINS`).

Leave out `--add-cloudsql-instances` if using Neon. `--no-allow-unauthenticated` is what makes it private: only identities granted `roles/run.invoker` get past Cloud Run.

## Phase 8 — First deploy: web

```powershell
gcloud builds submit web --tag "$REGION-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/welcomeme-web:initial"
$BACKEND_URL = (gcloud run services describe welcomeme-backend --region=$REGION --format="value(status.url)")

gcloud run deploy welcomeme-web `
  --image="$REGION-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/welcomeme-web:initial" `
  --region=$REGION --service-account=$WEB_SA --allow-unauthenticated `
  --port=3100 --memory=512Mi --cpu=1 --min-instances=1 --max-instances=5 `
  --set-env-vars="BACKEND_API_URL=$BACKEND_URL,ROOT_DOMAIN=welcomeme.com"

# The web service — and only it — may call the API.
gcloud run services add-iam-policy-binding welcomeme-backend --region=$REGION `
  --member="serviceAccount:$WEB_SA" --role=roles/run.invoker
```

`--min-instances=1` on the web service (≈ US$5–10/month, billed at the idle rate) keeps one instance warm, so the first guest after a quiet spell does not wait 1–3 s for a cold start — guests open an invitation once and judge it instantly. The backend can stay at 0: a cold backend costs ~1 s once, and Cloud Scheduler wakes it every 5 minutes anyway. Set `--min-instances=0` on web too if cost matters more than first-load speed.

`NEXT_PUBLIC_SITE_URL` is build-time; the Dockerfile build uses the default until a `--build-arg` is added. It only affects metadata URLs.

## Phase 9 — Cloud Build triggers (deploy on push to `main`)

Connect the GitHub repo `MilindVedi/Invitations` to Cloud Build (Console → Cloud Build → Repositories), then:

```powershell
foreach ($svc in "backend","web") {
  gcloud builds triggers create github --name="welcomeme-$svc-deploy" --region=$REGION `
    --repo-owner=MilindVedi --repo-name=Invitations --branch-pattern='^main$' `
    --build-config="deploy/cloudbuild/$svc.cloudbuild.yaml" --included-files="$svc/**" `
    --service-account="projects/$PROJECT_ID/serviceAccounts/$PROJECT_NUMBER-compute@developer.gserviceaccount.com"
}
```

The build service account needs `roles/run.developer`, `roles/artifactregistry.writer`, and `roles/iam.serviceAccountUser` on `welcomeme-backend` and `welcomeme-web` (to deploy as them). The triggers only roll out images — env vars and secrets stay as set in Phases 7–8.

## Phase 10 — Seed, scheduler, external services

**Seed** (plan + templates; safe to re-run):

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

**Google OAuth client** (Console → APIs & Services → Credentials → Web application):
- Authorised JavaScript origins: `https://welcomeme.com`
- Authorised redirect URI: `https://welcomeme.com/api/auth/google/callback` (= `GOOGLE_CALLBACK_URL`)
- Consent screen authorised domain: `welcomeme.com`

**Razorpay** → Settings → Webhooks: URL `https://welcomeme.com/api/webhooks/razorpay`, events `payment.captured`, `payment.failed`, `refund.processed`; the secret you set here is `WELCOMEME_RAZORPAY_WEBHOOK_SECRET`. JSMF's `docs/pdf-platform/03-razorpay-testing-and-go-live.md` checklist applies unchanged.

**Email — Resend and/or MSG91, switchable as in JSMF.** Set up both so you can flip between them:
- Resend: verify `welcomeme.com` (SPF + DKIM records in GoDaddy DNS); secret `WELCOMEME_RESEND_API_KEY`.
- MSG91: verify the domain under Email → Domains; create one template with subject `WelcomeMe - {{subject}}` and body `{{body}}`; secret `WELCOMEME_MSG91_AUTH_KEY`, env `MSG91_EMAIL_TEMPLATE_ID`.
- `MAIL_FROM="WelcomeMe <no-reply@welcomeme.com>"`.

Switch with one variable, no rebuild:

```powershell
gcloud run services update welcomeme-backend --region=$REGION --update-env-vars=MAIL_DRIVER=msg91   # or resend
```

The env validation refuses to boot if the selected driver's keys are missing, so a bad switch fails the new revision and the old one keeps serving.

## Phase 11 — Domain and wildcard subdomains (load balancer)

Why a load balancer and not Firebase Hosting: [../02-architecture.md](../02-architecture.md#wildcard-subdomains--the-one-hosting-difference-from-jsmf).

```powershell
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

# 3. Wildcard certificate (DNS authorisation — works for *.welcomeme.com)
gcloud certificate-manager dns-authorizations create welcomeme-dns-auth --domain=welcomeme.com
gcloud certificate-manager dns-authorizations describe welcomeme-dns-auth   # → add the CNAME it shows at your DNS provider
gcloud certificate-manager certificates create welcomeme-cert `
  --domains="welcomeme.com,*.welcomeme.com" --dns-authorizations=welcomeme-dns-auth
gcloud certificate-manager maps create welcomeme-cert-map
gcloud certificate-manager maps entries create welcomeme-apex     --map=welcomeme-cert-map --certificates=welcomeme-cert --hostname="welcomeme.com"
gcloud certificate-manager maps entries create welcomeme-wildcard --map=welcomeme-cert-map --certificates=welcomeme-cert --hostname="*.welcomeme.com"

# 4. HTTPS front end
gcloud compute target-https-proxies create welcomeme-https-proxy --url-map=welcomeme-urlmap --certificate-map=welcomeme-cert-map --global
gcloud compute forwarding-rules create welcomeme-https --global --load-balancing-scheme=EXTERNAL_MANAGED `
  --address=welcomeme-ip --target-https-proxy=welcomeme-https-proxy --ports=443
```

**HTTP → HTTPS redirect:** create a second URL map whose default is a `httpsRedirect` (Console: Load balancing → the LB → "Create HTTP-to-HTTPS redirect"), a target HTTP proxy for it, and a forwarding rule on port 80 using the same IP.

**DNS** at your registrar: `A welcomeme.com → $IP` and `A *.welcomeme.com → $IP`. The certificate turns ACTIVE once the DNS-authorisation CNAME resolves (minutes to an hour): `gcloud certificate-manager certificates describe welcomeme-cert`.

**Then:**

```powershell
# Close the .run.app door on the web service: traffic must come through the LB.
gcloud run services update welcomeme-web --region=$REGION --ingress=internal-and-cloud-load-balancing

gcloud run services update welcomeme-backend --region=$REGION --update-env-vars=`
"APP_URL=https://welcomeme.com,PUBLISHED_SITE_URL_PATTERN=https://{slug}.welcomeme.com,GOOGLE_CALLBACK_URL=https://welcomeme.com/api/auth/google/callback,OAUTH_ALLOWED_REDIRECTS=https://welcomeme.com/auth/callback,CORS_ORIGINS=https://welcomeme.com,MAIL_FROM=WelcomeMe <no-reply@welcomeme.com>"
```

**Cloud CDN.** Published pages and `/api/public/sites/:slug` are sent `no-store` (a site can lock, activate or be republished at any second), so the CDN only caches what is safe: `_next/static/*` (immutable, a year) and photos in the public bucket. If page load ever needs caching, add a short CDN TTL with on-publish invalidation rather than a blind TTL.

**Interim, without the LB:** map only `welcomeme.com` (Firebase Hosting rewrite to `welcomeme-web`, exactly as JSMF does) and set `PUBLISHED_SITE_URL_PATTERN=https://welcomeme.com/s/{slug}`. Everything works; addresses are paths instead of subdomains.

## Phase 12 — Verify

1. `https://welcomeme.com/api/health` → `{"status":"ok","database":"up"}`; the backend's `.run.app` URL directly → 403.
2. `https://welcomeme.com/api/health/client-ip` shows **your** IP, and `-H "X-Forwarded-For: 1.2.3.4"` does not change it. If it shows a Google address, add the missing proxy range to `TRUST_PROXY_RANGES` (JSMF Phase 9.1 explains why it is a list, not a hop count).
3. `https://welcomeme.com/api/internal/sweeps` (POST) → 404.
4. Sign up with email (code arrives), sign in with Google, create a site, upload a photo, publish, open `https://<slug>.welcomeme.com`, share the link in WhatsApp (preview shows title/photo).
5. Activate with Razorpay **test** keys; confirm the receipt email and that the site stays visible after the trial.
6. Set `TRIAL_DURATION_MINUTES=2` on a test deployment to watch a site lock and the locked-visit email arrive.
