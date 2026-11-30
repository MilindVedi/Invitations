# Operations runbook

Day-to-day tasks on production. Every command uses the WelcomeMe project and account; never the agnext account, and never JSMF's project.

```powershell
$A = "--project=welcomeme-prod --account=milindvedi@gmail.com"
$REGION = "asia-south1"
```

> **AGENTS.md applies:** never delete a cloud resource without the owner's explicit OK.

## Deploys

| What | How |
| :-- | :-- |
| Ship code | Push to `main`. `backend/**` changes run `welcomeme-backend-deploy`; `web/**` changes run `welcomeme-web-deploy` |
| Watch builds | `gcloud builds list --region=global --limit=5 $A`, or Console → Cloud Build → History |
| Build logs | `gcloud builds log <BUILD_ID> --region=global $A` |
| Which revision is live | `gcloud run services describe welcomeme-backend --region=$REGION $A --format="value(status.latestReadyRevisionName)"` |
| Roll back | `gcloud run services update-traffic welcomeme-backend --region=$REGION --to-revisions=<previous-revision>=100 $A`. Migrations are forward-only, so roll back code only if the old code works with the new schema (additive migrations are designed to allow this) |
| Change an env var | `gcloud run services update welcomeme-backend --region=$REGION --update-env-vars=KEY=value $A`. For values containing commas, use a custom delimiter: `--update-env-vars="^@^A=x,y@B=z"`. Record it in [gcp/03-secrets-and-env.md](gcp/03-secrets-and-env.md) |
| Rotate a secret | `gcloud secrets versions add WELCOMEME_<NAME> --data-file=<file> $A`, then any `services update` to start a revision that reads `:latest` |
| Clear the CDN by hand | `gcloud compute url-maps invalidate-cdn-cache welcomeme-urlmap --path="/*" --global --async $A` |

## Admin panel

`https://welcomeme.in/admin`, for accounts listed in `ADMIN_EMAILS` (production: `milindvedi@gmail.com`):

| Task | Where |
| :-- | :-- |
| Edit Terms / Privacy / Refund / Delivery / Contact | Admin → Legal → the document → edit draft → Publish (MINOR for wording, MAJOR for real changes; say what changed) |
| Undo a published change | Open the older version in the history → *Restore as new draft* → Publish (it becomes the next number) |
| See who accepted what | Admin → Legal → Acceptances |
| Change the price | Admin → Pricing. Existing orders keep their price |
| Add or remove an admin | `gcloud run services update welcomeme-backend --region=$REGION --update-env-vars="^@^ADMIN_EMAILS=a@x.com,b@y.com" $A` |

## Re-seed production

**Not needed any more:** every backend start syncs the template catalogue and the plan (`CatalogueSyncService`). The command below is only for a database no API has started against. The seed only upserts and marks old templates inactive; it never deletes.

```bash
# 1. Proxy to Cloud SQL on 5436 (leave running)
cloud-sql-proxy welcomeme-prod:asia-south1:welcomeme-postgres --port 5436 --gcloud-auth
# 2. In backend/: build the URL from the secret without printing it, then seed
DATABASE_URL="$(gcloud secrets versions access latest --secret=WELCOMEME_DATABASE_URL --project=welcomeme-prod --account=milindvedi@gmail.com \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const u=new URL(s.trim().replace(/^postgres(ql)?:/,"http:"));process.stdout.write(`postgresql://${u.username}:${u.password}@127.0.0.1:5436${u.pathname}`)})')" npm run seed
```

## Looking at data

- Read-only SQL: the proxy above plus any client. **Production rows can't be deleted.** The trigger refuses it, and the one audited escape hatch is documented in [03-data-model.md](03-data-model.md).
- Orders needing a person: `SELECT id, review_reason, created_at FROM orders WHERE needs_review ORDER BY created_at;`
- An entity's history: `SELECT created_at, actor, action, data FROM audit_logs WHERE entity_id = '<id>' ORDER BY created_at;`

## Logs

| Looking for | Query (Console → Logging, or `gcloud logging read '<query>' --freshness=1h $A`) |
| :-- | :-- |
| Backend errors | `resource.labels.service_name="welcomeme-backend" AND severity>=ERROR` |
| Payment activity | `resource.labels.service_name="welcomeme-backend" AND jsonPayload.activity=~"^(order|payment|checkout)\."` |
| Sweeps ran | `resource.labels.service_name="welcomeme-backend" AND textPayload:"Reconciliation"` |
| Load balancer requests | `resource.type="http_load_balancer"` |

## Health checks

| Check | Expect |
| :-- | :-- |
| `https://welcomeme.in/api/health` | `{"status":"ok","database":"up"}` |
| `https://welcomeme.in/api/health/client-ip` | Your own public IP; adding `-H "X-Forwarded-For: 1.2.3.4"` changes nothing |
| `curl -X POST -d '' https://welcomeme.in/api/internal/sweeps` | 404 |
| `https://anything.welcomeme.in/` (no such site) | 404 page |
| `https://www.welcomeme.in/x` | 301 → `https://welcomeme.in/x` |
| Certificate | `gcloud certificate-manager certificates describe welcomeme-cert $A` → `ACTIVE` |

## Common situations

| Situation | Do |
| :-- | :-- |
| New revision won't start | `gcloud run revisions list --service=welcomeme-backend --region=$REGION $A`; read that revision's logs. Usual causes: env validation (the log names the variable) or a failed migration. The old revision keeps serving meanwhile |
| Email not arriving | Resend dashboard → Emails (status and bounce reason). Check `MAIL_DRIVER`, `MAIL_FROM` and that `welcomeme.in` is still verified in Resend |
| Switch Razorpay between test and live | Production is **live** (since 2026-11-30). Keys: `RAZORPAY_KEY_ID` env on `welcomeme-backend`, plus the secrets `WELCOMEME_RAZORPAY_KEY_SECRET` / `WELCOMEME_RAZORPAY_WEBHOOK_SECRET` (label `mode=live\|test`). Add a new secret version (written without a trailing newline), set the Key Id, then roll a new revision (secrets are read at start-up). The webhook secret must equal the one on the dashboard's webhook for that mode. Check a key pair with a read-only `GET https://api.razorpay.com/v1/payments?count=1` |
| Paid but not activated | Find the order (`needs_review`, `review_reason`); the reconciliation sweep retries pending orders every 5 minutes. Refunds are issued in the Razorpay dashboard and arrive by webhook |
| Owner wants a deleted site back | Clear `deleted_at` on the site (and on photos, moving each file back from `trash/` in the private bucket) inside a transaction that also writes an `audit_logs` row. No admin screen yet |
| Certificate stuck in PROVISIONING | Check the `_acme-challenge` CNAME still resolves: `Resolve-DnsName _acme-challenge.welcomeme.in -Type CNAME` |
