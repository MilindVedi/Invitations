# Data model

Source of truth: [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma). Conventions from JSMF: snake_case tables, uuid v7 keys, `timestamptz`, money as `BigInt` paise.

| Table | Purpose |
| :-- | :-- |
| `users` | One account per email. `password_hash` null for Google-only accounts. |
| `oauth_accounts` | Google identities linked to users (keyed on Google's `sub`, never email). |
| `verification_codes` | Signup codes, password-reset codes, Google handoff codes. Hashed, single-use, attempt-limited. |
| `refresh_tokens` | Hashed, rotating; `token_family_id` enables replay detection. |
| `templates` | The catalogue, synced from `src/modules/templates/domain/catalogue.ts` on every API start (`CatalogueSyncService`); retired keys get `is_active=false`, never removed. The visual design is a web component keyed by `key`. |
| `sites` | One invitation website: slug, template, draft `content`, `published_content`, trial/activation timestamps (plus `activation_order_id`, the order that paid), locked-visit counters, `deleted_at`. |
| `site_slug_history` | Addresses a site moved away from. Never reusable by another site, so a shared link cannot be taken over. |
| `site_media` | Photos, by storage address (provider/bucket/key), never by URL. `deleted_at`: a removed photo is moved to the private bucket under `trash/` and the row points there. |
| `site_daily_visits` | Views and locked attempts per site per day (Asia/Kolkata). |
| `rsvps` | Guest responses; `edit_key_hash` lets the same browser change its answer. `deleted_at` when the owner removes one. |
| `plans` | Activation price(s). `LIFETIME` is created on first start (`ACTIVATION_PLAN_INITIAL_PRICE_MINOR`, default ₹199); its price is then changed only from `/admin/pricing` (audited `plan.price_changed`). |
| `orders` | One per checkout; `number` → `WM-000123`. Snapshots of plan, buyer and price (`subtotal − discount + tax = amount`, enforced by a CHECK). `needs_review` + `review_reason` flag money that needs a person (wrong amount, paid twice, paid for a deleted site). Status `PENDING → PAID`, then possibly `PARTIALLY_REFUNDED` / `REFUNDED`; `EXPIRED` when reconciliation gives up. |
| `payments` | One per Razorpay order (checkout attempt). |
| `refunds` | Refunds Razorpay processed (issued from its dashboard). Unique `provider_refund_id`; their sum decides whether an order is refunded in full. |
| `payment_webhook_events` | Every *verified* webhook verbatim. Unique `(provider, event_id)`; only a row with `processed_at` set counts as a duplicate — a failed one (`error`) is retried on redelivery, as in JSMF. |
| `email_deliveries` | Sends counted against the Resend quota (JSMF's MailService). |
| `legal_document_versions` | Terms, Privacy, Refund, Delivery and Contact, versioned. A draft becomes `1.0`, `1.1`, `2.0` at publish (hash, publisher, effective time); published rows can never change, discarded drafts keep their row (`deleted_at`). See [06-legal-documents.md](06-legal-documents.md). |
| `legal_acceptances` | Insert-only: who accepted / acknowledged which exact version, in what context (`SIGNUP` / `RE_ACCEPT` from the accept screen; `CHECKOUT` + order is supported but not sent today), with time, IP and user agent. |
| `plans` (payment test) | Besides the activation plan, `PAYMENT_TEST` (₹1) is created on every API start. Its orders have no site, activate nothing, send no receipt, and are left out of revenue on the dashboard. |
| `platform_settings` | Admin switches, one row per key (today only `legal.acceptance_required`, the mandatory-acceptance switch). Updated in place, every change audited (`setting.changed`), never deleted (trigger). A missing row means the default (off). |
| `audit_logs` | Append-only trail of deletes, address changes, payments, refunds and activations — with actor, request id and before/after data. No foreign keys, so it outlives what it describes. |

## Decisions worth knowing

- **Access state is derived** (`activated_at`, `trial_ends_at`), not stored — see architecture.
- **Content is JSON, validated by zod** (`sites/domain/content.ts`, `schemaVersion: 1`) on every save. Links must be `http(s)` (a `javascript:` URL would be stored XSS on a public page); unknown keys are refused. Photos are referenced by media id — `hero.coverMediaId`, `hero.patternMediaId` (optional: a photo set into the design itself, drawn only by templates whose meta sets `features.patternPhoto`, today Phulkari; others ignore it), `hosts[].photoMediaId`, `story[].mediaId` and `gallery[]` — and `referencedMediaIds` collects them so a save may only point at the site's own photos and the public page gets their URLs. Removing a photo in the editor clears every reference to it first.
- **Slugs** are DNS labels: 3–40 chars, `a-z 0-9 -`, no leading/trailing/double hyphen, not reserved (`sites/domain/slug.ts`). Lower-cased by the app, unique in the database.
- **Nothing is ever hard-deleted.** Users, sites, photos and replies are soft-deleted (`deleted_at`, users get status `DELETED`); every foreign key is `RESTRICT`; and a trigger refuses `DELETE`/`TRUNCATE` on every table holding user data, money or history, and any change to `audit_logs`. A purge that is truly required (a legal erasure, a retention job) must write an `audit_logs` row and run `SET LOCAL welcomeme.allow_hard_delete = 'on'` in its own transaction. `verification_codes` and `refresh_tokens` are short-lived credentials and stay purgeable.
- **Deleting a site** is soft: it goes offline and leaves the dashboard; its row, replies, orders and visits stay, its photos move to the private bucket, and its address stays reserved.
- **The database enforces its invariants too** (CHECK constraints: positive amounts, consistent order totals, `paid_at` matching status, slug format, published sites having content, sane RSVP counts), and the sweeps use partial indexes covering only rows still waiting.
- **Photos are public objects.** A locked site's photos are still reachable by their exact (unguessable) URL. If that ever matters, move them to the private bucket and sign URLs at render time — at the cost of CDN caching.
