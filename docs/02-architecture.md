# Architecture

## Overview

```
                    Browser / guests                      Razorpay      Google
                          │  https://welcomeme.in          │ webhook     │ OAuth
                          │  https://<slug>.welcomeme.in   │             │
                          ▼                                 ▼             ▼
            ┌───────────────────────────────────────────────────────────────┐
            │ Global HTTPS load balancer  34.149.164.109                    │
            │  wildcard cert *.welcomeme.in · Cloud CDN · www/http → https  │
            └──────────────────────────────┬────────────────────────────────┘
                                           ▼
            ┌───────────────────────────────────────────────────────────────┐
            │ welcomeme-web  (Next.js, Cloud Run, public)                   │
            │  src/proxy.ts                                                 │
            │   • /api/*  → backend, with the web service's IAM ID token    │
            │   • <slug>.welcomeme.in/ → /s/<slug> (published site)        │
            │   • /api/internal/* refused                                   │
            └──────────────────────────────┬────────────────────────────────┘
                                           │ X-Serverless-Authorization (IAM)
            ┌──────────────────────────────▼────────────────────────────────┐
            │ welcomeme-backend  (NestJS, Cloud Run, PRIVATE — IAM invoker)  │◄── Cloud Scheduler
            │  identity · sites · media · rsvp · billing · notifications    │    POST /api/internal/sweeps
            └───────┬───────────────────┬────────────────────┬──────────────┘    every 5 min (OIDC)
                    ▼                   ▼                    ▼
              PostgreSQL          Cloud Storage           Resend (email)
        (Cloud SQL, no hard       private + public bucket
         deletes, audit log)
```

The live GCP resources, IAM, pipeline and costs are in [gcp/01-infrastructure.md](gcp/01-infrastructure.md); security controls in [04-security.md](04-security.md).

This is JSMF's deployment shape: one private API, a public Next.js service that proxies `/api/*` to it with a Google identity token, Cloud Build triggers per service, and Cloud Scheduler for background work. Everything below that is new is specific to WelcomeMe.

## One web app, thousands of sites

`web/` serves the marketing site, the dashboard **and** every published invitation. `src/proxy.ts` reads the `Host` header: `rahul-birthday.welcomeme.in/` is rewritten to `/s/rahul-birthday`, which server-renders the site (so WhatsApp link previews get real Open Graph tags). Platform subdomains (`www`, `app`, `api` …) are never treated as sites, and the backend refuses those names as slugs.

### Wildcard subdomains — the one hosting difference from JSMF

JSMF puts custom domains on Firebase Hosting, because Cloud Run domain mappings are unavailable in `asia-south1`. That does **not** work for `*.welcomeme.in`:

- Firebase Hosting does not support wildcard custom domains, and
- Firebase **rewrites the Host header** to the `.run.app` name (documented in JSMF's `docs/gcp/03-secrets-and-env.md`), so the app could not tell which site was requested anyway.

The GCP-native answer is a **global external Application Load Balancer** with a **serverless NEG** pointing at `welcomeme-web`, and a **Certificate Manager** wildcard certificate (`welcomeme.in` + `*.welcomeme.in`, DNS-authorised). The LB preserves `Host`, terminates TLS for every subdomain, and is where **Cloud CDN** plugs in. Cost: roughly the forwarding-rule charge (~US$18/month) plus traffic. Setup: [gcp/02-deployment-guide.md](gcp/02-deployment-guide.md), Phase 11.

**Until the LB exists**, the app works with path URLs: set `PUBLISHED_SITE_URL_PATTERN=https://welcomeme.in/s/{slug}` (Firebase Hosting or any domain in front is fine for that). Links shared in that period keep working after the switch, because `/s/<slug>` is always served.

## Authentication

JSMF's identity model, trimmed of phone sign-in and admin invitations:

- **Email + password.** `POST /auth/signup/start` emails a 6-digit code and creates nothing; `/auth/signup/verify` creates the account. Passwords are Argon2id. Reset: `/auth/password/forgot` → `verify-code` → `reset` (also how a Google-only account sets a first password). Reset and password change revoke every session.
- **Google.** `/auth/google/start` → Google → `/auth/google/callback` → redirect to the web app with a single-use handoff code → `POST /auth/google/exchange`. Tokens never appear in a URL. A Google sign-in whose verified email matches an existing account is **linked** to it (one person, one account).
- **Sessions.** RS256 access tokens (15 min, in memory in the browser) + opaque refresh tokens (30 days, stored hashed, single-use, rotated; replaying a rotated token revokes the whole family).
- Guards are global and fail closed: every route needs a token unless marked `@Public()`.

## Sites, trial and lock

A site's public visibility is **derived**, never stored (`sites/domain/access.ts`):

```
activated_at set          → ACTIVE
now < trial_ends_at       → TRIAL      (set once, at first publish)
otherwise                 → LOCKED
```

So a site locks at exactly the right second with no job to run. `content` is the draft the editor saves; `published_content` is the snapshot guests see, taken at publish — editing never changes the live site until the owner publishes again.

`GET /public/sites/:slug` returns either the full content (ACTIVE/TRIAL) or a teaser (LOCKED: just the headline). It is a pure read, never cached, because the state can change at any second (trial ends, payment lands, owner republishes). Visits are recorded separately by a browser beacon (`POST /public/sites/:slug/visits`), so crawlers that do not run scripts are not counted.

## Activation payment

Modelled on JSMF's Razorpay integration, which takes real payments: the same adapter and stub (byte-for-byte apart from names), and `ActivationService` follows JSMF's `PaymentService` rule for rule.

1. `POST /sites/:id/activation/checkout` creates an `orders` row — plan name, buyer, subtotal/discount/tax and total are **snapshots**, so later price or profile changes never rewrite it — then a Razorpay order carrying our order id in its `notes`. A pending order for the same site and price from the last 30 minutes is handed back instead (double clicks, a reopened tab), but only if Razorpay still knows it under the current keys for the same amount. After the switch from test to live keys a test-mode order isn't, and handing it to the live checkout made Razorpay show "Something went wrong", so such an order is skipped (`checkout.reuse_skipped`) and a fresh one made.
2. The browser opens Razorpay Checkout (`web/src/lib/razorpay.ts`, after JSMF main-web's). A failed attempt doesn't end it — Razorpay lets the buyer retry in the same window — so a failure is only reported if they close the window without paying. On success `POST /activation/verify` checks the signature **and** asks Razorpay for the payment's real status; if it is not captured yet, the page polls the order.
3. Razorpay's `payment.captured` webhook (via the web proxy, as in JSMF) is the authority — it works even if the buyer closed the tab.
4. A reconciliation sweep asks Razorpay about pending orders no webhook settled.

All three paths call one idempotent `settle()`: a conditional update to `PAID` decides who activates the site (recorded as `sites.activation_order_id`) and sends the receipt; an order already refunded is never settled again. Anything that needs a person is **flagged, not dropped**: a capture for the wrong amount (payment id and raw payload kept), a second payment for an already-active site, or a payment for a deleted site sets `orders.needs_review` with a `review_reason`. Every money event is written to `audit_logs`.

Webhook rules (all from JSMF):

- **Bad signature → 400, not stored.** Storing a forged event id would make the genuine delivery look like a duplicate.
- **Only a processed event is a duplicate.** One whose handling failed answers 5xx and is retried when Razorpay redelivers it.
- **A missing `payments` row is rebuilt** from the order id in the Razorpay order's notes (a crash between creating the Razorpay order and writing the row).
- **Other apps' events are ignored, not failed.** A Razorpay webhook receives every event on the account; if WelcomeMe and JSMF ever share one account, each sees the other's payments and refunds and acknowledges them without acting. (JSMF already ignores orders without its own `jsmf_order_id` note.)
- **Refunds** are issued from the Razorpay dashboard (there is no admin screen yet) and arrive as `refund.processed`. Partial refunds leave the site active; when refunds add up to the whole payment, the order becomes `REFUNDED`, the activation is removed (unless another paid order covers the same site), and the owner is emailed.

## Legal documents and admin

Terms, Privacy, Refund, Delivery and the Contact page are versioned rows (`legal_document_versions`), published from `/admin/legal` and read by the web's public pages; published versions are immutable and every acceptance is an insert-only row. Sign-up and payment show a "By … you agree" line, not a checkbox (as in JSMF). Acceptance is optional by default; an admin switch on `/admin/legal` (`platform_settings`) makes it mandatory, and then a global `LegalAcceptanceGuard` refuses signed-in users who haven't accepted the latest major Terms / Privacy (403 `LEGAL_ACCEPTANCE_REQUIRED`) until they tick the web's accept screen. Admins are the accounts in `ADMIN_EMAILS`; the same panel sets the activation price, shows a read-only dashboard (users, invitations, visits, RSVPs, payments, a per-user timeline; `modules/analytics`) and has a ₹1 payment test through the live checkout (`/test-a-payment`, an order on the `PAYMENT_TEST` plan with no site), described in [07-admin-insights.md](07-admin-insights.md). Ported from JSMF's legal module — details in [06-legal-documents.md](06-legal-documents.md).

**Boot-time sync.** Every API start syncs the template catalogue and the activation plan (`CatalogueSyncService`) and publishes v1.0 of any legal document that has none (`LegalSeedService`), so deploys never need a manual seed.

## Background work

One trigger, several sweeps (JSMF's `SweepRegistry`): payment reconciliation and owner notifications. On Cloud Run (`SWEEP_TRIGGER=http`), Cloud Scheduler calls `POST /api/internal/sweeps` every 5 minutes with an OIDC token; `InternalOnlyGuard` refuses the route if it arrived through the web proxy. Locally (`cron`), an in-process timer runs them. Every email claims its row with a conditional update first, so overlapping runs never double-send.

## Media

Photos upload as multipart through the API (≤ 8 MB, validated by magic bytes — JPEG/PNG/WebP/GIF; HEIC is refused with a clear message), stored in the **public** bucket under `sites/<siteId>/<uuid>`. Content references photos by id, and every save checks the ids belong to that site. If uploads ever need to exceed Cloud Run's 32 MiB request cap or bypass the API, JSMF's direct-to-GCS resumable upload module is the path.

## Why Cloud Run

Invitation traffic is bursty: a link is shared on WhatsApp, dozens of guests open it within minutes, then nothing for days. Cloud Run scales with each burst and back to zero, every request is stateless (content in Postgres, photos in GCS), one image serves every site, and it is the same operational model as JSMF. A VM would mean patching and paying for idle capacity; GKE is more machinery than this needs.

What to tune (all covered in the deployment guide):
- **Cold starts** — `min-instances=1` on the web service, so the first guest after a quiet spell is not kept waiting.
- **Database connections** — `connection_limit` in `DATABASE_URL` × `max-instances` must stay under the database's limit.
- **32 MiB request cap** — fine for 8 MB photos; video or larger files would need JSMF's direct-to-GCS upload path.

## Ports

| | JSMF | WelcomeMe |
| :-- | :-- | :-- |
| API | 4000 | 4100 |
| Web | 3000–3003 | 3100 |
| Postgres (local) | 5433 | 5435 |
