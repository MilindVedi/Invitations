# Data model

Source of truth: [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma). Conventions from JSMF: snake_case tables, uuid v7 keys, `timestamptz`, money as `BigInt` paise.

| Table | Purpose |
| :-- | :-- |
| `users` | One account per email. `password_hash` null for Google-only accounts. |
| `oauth_accounts` | Google identities linked to users (keyed on Google's `sub`, never email). |
| `verification_codes` | Signup codes, password-reset codes, Google handoff codes. Hashed, single-use, attempt-limited. |
| `refresh_tokens` | Hashed, rotating; `token_family_id` enables replay detection. |
| `templates` | The catalogue. Seeded from `src/modules/templates/domain/catalogue.ts`; the visual design is a web component keyed by `key`. |
| `sites` | One invitation website: slug, template, draft `content`, `published_content`, trial/activation timestamps, locked-visit counters. |
| `site_media` | Photos, by storage address (provider/bucket/key), never by URL. |
| `site_daily_visits` | Views and locked attempts per site per day (Asia/Kolkata). |
| `rsvps` | Guest responses; `edit_key_hash` lets the same browser change its answer. |
| `plans` | Activation price(s). `LIFETIME` seeded. |
| `orders` | One per checkout; `number` → `WM-000123`. `site_id` is SET NULL on delete — payment records outlive sites. Status `PENDING → PAID`, then possibly `PARTIALLY_REFUNDED` / `REFUNDED`; `EXPIRED` when reconciliation gives up. |
| `payments` | One per Razorpay order (checkout attempt). |
| `refunds` | Refunds Razorpay processed (issued from its dashboard). Unique `provider_refund_id`; their sum decides whether an order is refunded in full. |
| `payment_webhook_events` | Every *verified* webhook verbatim. Unique `(provider, event_id)`; only a row with `processed_at` set counts as a duplicate — a failed one (`error`) is retried on redelivery, as in JSMF. |
| `email_deliveries` | Sends counted against the Resend quota (JSMF's MailService). |

## Decisions worth knowing

- **Access state is derived** (`activated_at`, `trial_ends_at`), not stored — see architecture.
- **Content is JSON, validated by zod** (`sites/domain/content.ts`, `schemaVersion: 1`) on every save. Links must be `http(s)` (a `javascript:` URL would be stored XSS on a public page); unknown keys are refused.
- **Slugs** are DNS labels: 3–40 chars, `a-z 0-9 -`, no leading/trailing/double hyphen, not reserved (`sites/domain/slug.ts`). Lower-cased by the app, unique in the database.
- **Deleting a site** removes its photos (bytes too), RSVPs and visit counts; orders remain.
- **Photos are public objects.** A locked site's photos are still reachable by their exact (unguessable) URL. If that ever matters, move them to the private bucket and sign URLs at render time — at the cost of CDN caching.
