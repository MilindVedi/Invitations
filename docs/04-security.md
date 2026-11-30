# Security

The controls WelcomeMe relies on, layer by layer, and the gaps still open. Infrastructure details (IAM grants, ingress, secrets) are in [gcp/01-infrastructure.md](gcp/01-infrastructure.md). Data-protection rules are in [03-data-model.md](03-data-model.md).

## 1. Network and infrastructure

| Control | How |
| :-- | :-- |
| HTTPS only, one way in | Global load balancer with a Google-managed certificate for `welcomeme.in` and `*.welcomeme.in`; port 80 answers only with a 301 to HTTPS. `welcomeme-web` accepts traffic only from the load balancer (ingress `internal-and-cloud-load-balancing`), so its `.run.app` address is closed |
| Private API | `welcomeme-backend` requires a Google identity token (IAM `run.invoker`), held only by `welcomeme-web` and `welcomeme-scheduler` |
| Scheduler routes can't be reached from outside | The web proxy returns 404 for `/api/internal/*` (decoded and slash-collapsed first, so `/api//internal` or `%69nternal` don't slip through). The backend's `InternalOnlyGuard` refuses the route if it came through the proxy at all |
| Least-privilege identities | One service account per role; secrets granted per secret; the deployer can roll out images and clear the CDN, nothing else. No service-account keys exist |
| Database | Cloud SQL accepts encrypted connections only, through the IAM-checked Cloud SQL connector; deletion protection on; daily backups ×7 |
| Buckets | Private bucket: public access prevented. Public bucket: photos open by exact (unguessable UUID) link but the bucket can't be listed |
| Isolation from JSMF | Separate GCP project, Cloud SQL instance, secrets, Resend key and service accounts |

## 2. Application

| Area | Control |
| :-- | :-- |
| Authentication | Argon2id passwords; 6-digit email codes for sign-up and reset; RS256 access tokens (15 min, kept in memory only) plus opaque refresh tokens (30 days, stored hashed, single-use, rotated; replaying a used one revokes the whole family). Reset or password change revokes every session |
| Google sign-in | Signed `state`; tokens never in a URL (single-use handoff code exchanged by POST); redirect targets limited to `OAUTH_ALLOWED_REDIRECTS` by exact origin + path |
| Admin | ADMIN role only for emails in `ADMIN_EMAILS` (applied on every request, so removal is immediate on the next revision); `/admin/*` routes are `@Roles('ADMIN')` on the server — the web's admin gate is only cosmetic. Every admin change (legal publish/draft, price, the mandatory-acceptance switch) is in `audit_logs` |
| Authorisation | Global guard, fail-closed: every route needs a session unless marked `@Public()`. Every site, photo and reply query is scoped to the owner, and deleted rows are filtered out (`deletedAt: null`) |
| Rate limiting | Two layers (per account when signed in, per IP otherwise, plus a per-IP ceiling); tighter limits on sign-up/forgot (4/min), sign-in, RSVP (10/min), uploads (30/min) and checkout. The real client IP comes from a proxy allow-list (`TRUST_PROXY_RANGES`, which includes the load balancer's IP), so a forged `X-Forwarded-For` is ignored |
| Input | Zod-validated content schema (`.strict()`, length caps); DTO validation with whitelist; uploads ≤ 8 MB, checked by magic bytes (JPEG/PNG/WebP/GIF only) |
| HTTP headers | `helmet()` on the API |
| Payments | Razorpay webhook HMAC verified before anything is stored; the verify call re-asks Razorpay for the real payment status; the amount must equal the order; settlement is a single conditional update (idempotent); mismatches and doubles are flagged for review, never silently accepted |
| Secrets in logs | `redactSecrets` strips codes, signatures and tokens from logged URLs and errors; secrets are never logged at boot. **Never logged, anywhere (API, web server, browser reports):** passwords, sign-in / reset / OAuth codes, access, refresh and handoff tokens, signatures and keys, `Authorization` and `Cookie` headers, request or response bodies, webhook payloads, card / UPI / bank details, invitation text (names, venues, messages), guest names, phones and notes, and the email address or name of any user or guest. Lines identify people by `userId`, `siteId`, `orderNumber` and `requestId` only; the request log adds ip and user agent. Query strings are always dropped. Validation failures log the field path, never the value; provider and library error text is redacted (an address in a provider's wording becomes `[email]`). The unhandled-error filter redacts messages and stacks because libraries like Prisma quote query values. Browser error reports are cut to short fields, redacted twice (in the browser and on the server) and carry the page path without its query string. `MAIL_DRIVER=log` in production (pre-launch only) logs just `mail.not_sent` with the tag: the message and recipient, which would hold sign-in codes, are printed only outside production. Chosen to be checked by grep: new log calls should not mention email, password, token, code, secret, phone or name |
| Config safety | `env.ts` refuses to boot production with development drivers (log mail, stub payments, local storage) or a placeholder sender, so a broken config never takes traffic |

## 3. Data protection

- **No hard deletes, enforced by the database:** a trigger refuses `DELETE`/`TRUNCATE` on user, money and history tables. User deletes are soft, photos are archived to the private bucket, and slugs are never reused. See [03-data-model.md](03-data-model.md).
- **Audit log:** append-only `audit_logs` (an `UPDATE` trigger blocks edits) records deletes, address changes and every money event, with actor and request id.
- **Snapshots:** an order keeps its own copy of price, plan and buyer, so later edits can't rewrite history.

## 4. Open gaps (priority order)

| # | Gap | Impact | Fix |
| :-- | :-- | :-- | :-- |
| 1 | The invitation page's server-side fetch doesn't pass the guest's IP | Every guest shares one IP bucket on `GET /api/public/sites/:slug`: a big WhatsApp group can hit the limit, and a failure shows "not found" | Forward a signed client IP or exempt the trusted server caller; map only 404 to `notFound()` |
| 2 | No security headers on the web app (CSP, HSTS, frame-ancestors, nosniff, Referrer-Policy) | Clickjacking and weaker XSS defence | Add them in `next.config.ts`, allowing Razorpay and the same-origin preview iframe |
| 3 | Email limits are per IP only | One attacker can spam an address with codes and use up the shared 100/day | Per-address cooldown, hourly cap, a separate receipt quota |
| 4 | Photo EXIF/GPS isn't stripped | Guests can read where a photo was taken | Re-encode with `sharp` on upload |
| 5 | Google sign-in has no PKCE / browser-binding cookie | Login CSRF | Add PKCE plus a nonce cookie |
| 6 | Rate limits in memory | Limits reset per instance (max 3) | Upstash Redis |
| 7 | No bot protection on sign-up/RSVP | Automated abuse | Cloudflare Turnstile |
| 8 | Containers run as root on `node:20` | Larger blast radius | `node:22`, `USER node` |
| 9 | Production Resend key has full access | A leak could change domains or read logs | Replace with a send-only key |
