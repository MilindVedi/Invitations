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
| See how things are going | Admin → Overview (pick a period); Payments, Users (with a per-person timeline) and Invitations for detail. See [07-admin-insights.md](07-admin-insights.md) |
| Check payments and webhooks still work | Admin → Payment test (`/test-a-payment`) → **Pay ₹1**. The test should show *Recorded by* and a `payment.captured` webhook within a minute or two. No webhook means Razorpay's webhook secret doesn't match `WELCOMEME_RAZORPAY_WEBHOOK_SECRET` |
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

## Logs and errors

Every API call writes one `http.request` line (method, path without query string, status, duration, `userId` when signed in, ip, user agent; 5xx = ERROR, 4xx = WARNING). Every meaningful action writes one `activity` line with ids and outcomes only. Every line written while serving a request carries `requestId` (also returned to the browser as the `X-Request-Id` header), `userId` and the trace, so one request or one person can be pulled out of the stream. In production the lines are JSON on stdout (`LOG_FORMAT=json`), so each field is a queryable `jsonPayload.*`.

### Find one user's activity

Take the user id from the admin panel or the `users` table (never search by email: emails are not logged).

| Looking for | Query |
| :-- | :-- |
| Everything one user did | `resource.labels.service_name="welcomeme-backend" AND jsonPayload.userId="<user id>"` (add `AND jsonPayload.activity:*` to hide the plain request lines) |
| One site's story | `jsonPayload.siteId="<site id>"` |
| One purchase | `jsonPayload.orderNumber="WM-000123"` |
| One failed request end to end | `jsonPayload.requestId="<id from the X-Request-Id header or an error screen>"` |
| Sign-in problems | `jsonPayload.activity=~"^auth\."  AND severity>=WARNING` |
| What an admin did | `jsonPayload.userId="<admin id>" AND (jsonPayload.path=~"^/api/admin/" OR jsonPayload.activity=~"^(legal|billing|admin)\.")` |
| Edits to an invitation | `jsonPayload.activity=("site.updated" OR "site.slug_changed" OR "site.template_switched" OR "media.uploaded" OR "media.removed")`; `changed` lists the parts touched (title, slug, template, content) and `sections` the content sections, never the text |

### Find errors

| Looking for | Where / query |
| :-- | :-- |
| All errors, both services | `severity>=ERROR` (add `resource.labels.service_name="welcomeme-backend"` or `"welcomeme-web"`) |
| Grouped, with counts and a new-issue email | Console → Error Reporting. Backend errors (`http.unhandled_error`, `http.server_error`, `process.crashed`, `sweep.failed`, `webhook.failed`, `reconciliation.order_failed`, `mail.failed`), web server errors (`web.request_error`) and browser errors (`client.error`, service `welcomeme-web-browser`) all land there |
| An unexpected exception | `jsonPayload.activity="http.unhandled_error"` — stack in `message`, route in `path`, user in `userId` |
| A deliberate 5xx (provider or storage unavailable) | `jsonPayload.activity="http.server_error"` |
| Browser errors | `jsonPayload.activity="client.error"` (message, path, release, digest; reported by `app/error.tsx` and `global-error.tsx` to `POST /api/client-errors`, throttled 10/min per client) |
| Web server errors | `jsonPayload.event="web.request_error"` (render, route handler, proxy; `digest` matches the reference shown on the error page) and `web.backend_call_failed` (the invitation page could not reach the API) |
| Failed emails | `jsonPayload.activity=~"^mail\.(failed|quota_exceeded|record_failed)"` (`tag` says which email, `status` the provider's HTTP status; never the recipient) |
| Sweeps | `jsonPayload.activity=~"^(sweep|reconciliation)\."` — `sweep.completed` carries each sweep's counts and duration, `sweep.failed` the error |

4xx answers (validation, not found, forbidden) are logged only as the WARNING `http.request` line; they are not errors. An unhandled exception is logged once, by `AllExceptionsFilter` (registered in `main.ts`), with the message and stack passed through `redactSecrets` (libraries such as Prisma quote the failing query's values).

### Activity events

Names are `area.past_tense_verb`. Fields are ids, counts, outcomes and reason categories. WARNING marks an expected-but-notable refusal, ERROR a failure.

| Area | Events |
| :-- | :-- |
| auth | `auth.signup_code_sent` `auth.signup_refused` `auth.signup_verify_failed` `auth.signup` `auth.login` `auth.login_failed` (reason: no such account / account has no password / wrong password / account not active) `auth.logout` `auth.refresh_failed` `auth.refresh_reuse_detected` (family revoked) `auth.password_forgot_requested` `auth.reset_code_verified` `auth.reset_code_failed` `auth.password_reset` `auth.password_reset_failed` `auth.password_changed` `auth.password_change_failed` `auth.code_attempt_failed` `auth.code_exhausted` |
| google | `auth.google_started` `auth.google_callback_completed` `auth.google_exchanged` `auth.google_exchange_failed` `auth.google_linked` `auth.google_failed` (stage + reason) `auth.google_token_exchange_failed` |
| sites | `site.created` `site.updated` `site.slug_changed` (old and new address) `site.template_switched` (from, to) `site.save_rejected` `site.save_conflict` `site.publish_refused` (problem codes) `site.published` `site.unpublished` `site.deleted` `site.locked_view` `site.content_invalid` `site.published_content_invalid` `site.template_defaults_invalid` |
| photos | `media.uploaded` (mediaId, sizeBytes, mimeType) `media.upload_refused` `media.upload_failed` `media.removed` `media.archived_with_site` `media.archive_failed` |
| rsvp | `rsvp.submitted` `rsvp.edited` `rsvp.edit_refused` `rsvp.rejected` (closed / locked) `rsvp.removed` |
| legal | `legal.accepted` `legal.acceptance_required` (the guard's refusal, WARNING) `legal.acceptance_required_changed` `legal.draft_created` `legal.draft_updated` `legal.draft_discarded` `legal.version_published` |
| billing and payments | `checkout.started` `checkout.reused` `checkout.reuse_skipped` `checkout.signature_invalid` `checkout.verify_rejected` `payment.settled` `payment.failed` `payment.duplicate_activation` `payment.amount_mismatch` `payment.record_rebuilt` `payment.settlement_ignored` `payment.provider_error` `payment.receipt_not_delivered` `payment.refund_email_not_delivered` `order.refunded` `order.partially_refunded` `billing.price_changed` `billing.price_change_refused` `admin.payment_test_started` |
| webhooks | `webhook.received` `webhook.rejected` `webhook.ip_rejected` `webhook.retrying` `webhook.failed` `webhook.foreign_payment_ignored` `webhook.foreign_refund_ignored` |
| sweeps | `sweep.run_completed` `sweep.run_failed` `sweep.skipped` `sweep.completed` `sweep.failed` `reconciliation.completed` `reconciliation.capture_found` `reconciliation.order_failed` `notify.locked_views` `notify.trial_ended` `notify.locked_views_failed` `notify.trial_ended_failed` |
| mail | `mail.sent` `mail.failed` `mail.quota_exceeded` `mail.record_failed` `mail.not_sent` (MAIL_DRIVER=log in production) |
| platform | `http.request` `http.unhandled_error` `http.server_error` `http.insecure_rejected` `http.internal_refused` `process.crashed` `client.error` |

Admin screens are covered by `http.request` (who, which `/api/admin/*` path, status) plus the change events above and the `audit_logs` table for what changed.

The optional web build variable `NEXT_PUBLIC_RELEASE` (any short build id) is sent with browser error reports so an issue can be tied to a deploy; without it the release shows as `unknown`.

### Older quick queries

| Looking for | Query (Console → Logging, or `gcloud logging read '<query>' --freshness=1h $A`) |
| :-- | :-- |
| Backend errors | `resource.labels.service_name="welcomeme-backend" AND severity>=ERROR` |
| Payment activity | `resource.labels.service_name="welcomeme-backend" AND jsonPayload.activity=~"^(order|payment|checkout)\."` |
| Sweeps ran | `resource.labels.service_name="welcomeme-backend" AND jsonPayload.activity=~"^(sweep|reconciliation)\."` |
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
