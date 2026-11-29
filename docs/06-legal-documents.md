# Legal documents, contact page and pricing (admin-managed)

Terms & Conditions, Privacy Policy, Refund & Cancellation Policy, Delivery Policy and the Contact page are **versioned records in the database**, edited and published from the admin panel. No deploy is needed to change them. The design is ported from JSMF's legal module (`JSMF/backend/src/modules/legal`, `JSMF/docs/legal/README.md`), adapted to one app and to WelcomeMe's no-hard-delete rule.

## Pages

| Page | Document type | Accepted by users? |
| :-- | :-- | :-- |
| `/terms` | `TERMS` | Yes: **ACCEPTED** at sign-up and at checkout |
| `/privacy` | `PRIVACY` | **ACKNOWLEDGED** at sign-up |
| `/refund-policy` | `REFUND` | **ACKNOWLEDGED** at checkout, per order |
| `/delivery-policy` | `DELIVERY` | Acknowledgeable (not asked for today) |
| `/contact` | `CONTACT` | Never (versioned so changes have a history) |
| `/legal/<type>/versions`, `/legal/<type>/v/<version>` | any | Archive: every published version stays readable |

Every platform page has a footer linking them. Published invitations (`<slug>.welcomeme.in`, `/s/*`) and template previews don't.

## The model

- **One document per type.** A version is a title plus an ordered list of sections `{ id, heading, body }`.
- **Section text is plain text, never HTML:** blank lines for paragraphs, `- ` for bullets, single newlines as line breaks, `[text](url)` for links (`/…`, `https://…`, `mailto:`, `tel:` only). The web renders it as React text, so a document can't inject markup.
- **Versions (`legal_document_versions`):**
  - At most one live draft per type.
  - Publishing turns the draft into the next number: `MINOR` 1.0 → 1.1, `MAJOR` 1.x → 2.0; the first is always 1.0.
  - Publishing stamps who, when, the effective time (now or scheduled) and a sha256 `content_hash` of the text.
  - A draft identical to the latest version is refused.
- **Current** = the newest published version whose `effective_at` has passed. The backend always works this out and never takes it from a client. It's cached for 60 s per API instance, so another instance may show the previous version for up to a minute after a publish.
- **Rolling back:** there's no "revert". *Restore as new draft* copies an old version's text into the draft (`based_on_version_id` records where it came from), and publishing it creates the next number.
- **Acceptances (`legal_acceptances`):** one row per explicit user action, sent only after the user ticks an unticked checkbox. Each row records:
  - the user and the exact version;
  - `ACCEPTED` (Terms) or `ACKNOWLEDGED` (policies);
  - the context: `SIGNUP`, `RE_ACCEPT`, or `CHECKOUT` plus the order;
  - server UTC time, IP and user agent.

  Accepting a newer version adds a row; nothing is overwritten.
- **Not enforced:** nobody is blocked for lacking an acceptance (`enforced: false`). To require it, port JSMF's `LEGAL_ACCEPTANCE_REQUIRED` guard (blocks with 403 until the latest MAJOR Terms/Privacy is accepted) and its `LegalGate` screen.

## Rules the database enforces (migration `20261129104251_legal_documents`)

| Rule | How |
| :-- | :-- |
| A published version can't be changed | `BEFORE UPDATE` trigger `legal_version_immutable` |
| A discarded draft is frozen | Same trigger (`deleted_at` set) |
| Nothing is hard-deleted (versions or acceptances) | `welcomeme_forbid_hard_delete` / `_forbid_truncate` triggers, as on every user, money and history table |
| Acceptances are insert-only | `BEFORE UPDATE` trigger `legal_acceptance_append_only` |
| An acceptance points at a published version | `BEFORE INSERT` trigger |
| At most one live draft per type | Partial unique index `WHERE status='DRAFT' AND deleted_at IS NULL` |
| A published row is complete (version, hash, kind, times) and never discarded; version looks like `N.N` | `CHECK` constraints |

Saving, discarding and publishing are also written to `audit_logs` (`legal_draft.created|updated|discarded`, `legal_version.published`), in the same transaction.

## Admin

- **Who:** accounts whose email is in the backend env var `ADMIN_EMAILS`. Production: `milindvedi@gmail.com`. The role applies on every request, so adding or removing an address takes effect with the next revision, with no database edit. The account must sign up / sign in on welcomeme.in like any user.
- **Where:** `https://welcomeme.in/admin`:
  - **Legal:** overview, a per-document editor with live preview, history, publish (major/minor, summary, optional schedule), restore as draft, and the acceptance trail.
  - **Pricing:** the one-time activation price.

### Pricing
- `PUT /admin/pricing` changes the price, audited as `plan.price_changed`.
- Existing orders keep their own price snapshot, and a pending checkout at the old price isn't reused.
- Limits: ₹1 to ₹1,00,000.
- The launch price, **₹199**, was set by the same migration (only if the price was still the ₹499 placeholder) and audited.
- The public price (`GET /activation/plan`) is shown on the home page and next to every pay button.

## API

| Method | Path | Who |
| :-- | :-- | :-- |
| GET | `legal/documents/:type` | Public: the current version |
| GET | `legal/documents/:type/versions` | Public: published versions list |
| GET | `legal/documents/:type/versions/:version` | Public: one published version |
| GET | `legal/me` | Signed in: per acceptable document, current / accepted / upToDate / hasUpdate |
| POST | `legal/accept` | Signed in: `{documents, context, orderId?}` |
| GET | `admin/legal` | ADMIN: overview + coverage |
| GET | `admin/legal/:type/versions`, `admin/legal/versions/:id` | ADMIN: history, one version |
| PUT / DELETE | `admin/legal/:type/draft` | ADMIN: save / discard (soft) the draft |
| POST | `admin/legal/:type/draft/publish` | ADMIN: `{changeKind, changeSummary, effectiveAt?}` |
| GET | `admin/legal/acceptances` | ADMIN: the trail, filter by type / version / user |
| GET / PUT | `admin/pricing` | ADMIN: read / change the activation price |

## First deployment

On boot, `LegalSeedService` publishes v1.0 of any type that has no version yet, from `backend/src/modules/legal/domain/initial-documents.ts` (written 2026-11-29 from the owner's answers):
- operator: Milind Vedi, an individual, Mohali;
- support: milindvedi@gmail.com, +91 9555093302;
- refunds only if an activated invitation doesn't work, reported within 7 days, or for duplicate or failed charges;
- courts: Mohali, Punjab;
- Grievance Officer: Milind Vedi.

After that the file is never read again; edit through `/admin/legal`.

## Code

- Backend: `backend/src/modules/legal/` (domain rules unit-tested in `legal-document.spec.ts`); pricing in `backend/src/modules/billing/{application/plan.service.ts,http/admin-pricing.controller.ts}`; admin role in `toAuthenticatedUser` (`identity/application/auth.service.ts`). End to end: the "Legal" sections of `backend/scripts/e2e-smoke.mjs`.
- Web: public pages under `web/src/app/{terms,privacy,refund-policy,delivery-policy,contact,legal}`; admin under `web/src/app/admin`; the footer and the legal-text renderer in `web/src/components/`.
