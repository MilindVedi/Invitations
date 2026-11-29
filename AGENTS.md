# Agent Rules & Preferences

## Cloud Resources
* **NEVER** delete any cloud resources (Cloud Run services, databases, buckets, load balancers, DNS records, webhooks, etc.) without asking for the user's explicit permission first. Explain what would be deleted and wait for confirmation.
* If WelcomeMe shares a GCP project with JSMF, never modify JSMF's resources (its Cloud Run services, secrets, buckets, triggers, service accounts). WelcomeMe resources are all prefixed `welcomeme-` / `WELCOMEME_`.

## JSMF is reference only
* The JSMF repository (`../JSMF/JSMF`) is a separate project used only as a reference for patterns and deployment. Never edit, commit to, or run write commands in it.

## Conventions
* Backend: NestJS modules under `backend/src/modules/<area>/{domain,application,http,infrastructure}`. Pure business rules live in `domain/` and are unit-tested without a database.
* Every new env var is validated in `backend/src/config/env.ts` and documented in `backend/.env.example` and `docs/gcp/03-secrets-and-env.md`.
* **No hard deletes, ever.** Soft-delete with `deleted_at` (users: status `DELETED`), filter `deletedAt: null` in every query, keep foreign keys `onDelete: Restrict`, and record deletes, address changes and anything involving money in `audit_logs` via `AuditService` (in the same transaction). The database enforces this with a trigger; see `docs/03-data-model.md` for the one audited escape hatch. User files are archived to the private bucket (`StorageService.archive`), never deleted.
* Legal pages (Terms, Privacy, Refund, Delivery, Contact) are versioned DB records edited at `/admin/legal` — never hardcode policy text in the web; see `docs/06-legal-documents.md`. Admins come from `ADMIN_EMAILS`. The template catalogue and plan sync on every API start (`CatalogueSyncService`), so a template change needs no manual re-seed.
* Schema changes: edit `backend/prisma/schema.prisma`, then `npx prisma migrate dev --name <change>` (needs the local Postgres from `docker compose up -d postgres`).
* The studio — `/create` (occasion → design → five questions with a live preview → inline sign-up → saved) and the editor at `/dashboard/sites/[id]` — lives in `web/src/studio/` and has its own design notes (`web/src/studio/DESIGN.md`). Sign-in and forgot-password pages are still functional placeholders until their designs arrive.
* Invitation templates are real designs: one folder per template in `web/src/templates/<name>/` with `meta.ts` (key, occasion, name, description, sections, palettes, sortOrder), `index.tsx` (the component, `TemplateProps`), `demo.ts` (sample site), a config file (palettes, copy), and a `DESIGN.md` (concept, tokens, rejected defaults). Register it in `web/src/templates/catalog.ts` (meta + demo) and `registry.tsx` (component), and add the same key to `backend/src/modules/templates/domain/catalogue.ts`, then re-seed. Templates read only `InvitationContent`, through `toKitModel()` in `web/src/templates/kit/` (shared dates, links, countdown, seeded randomness, demo helpers).
* Every template must: render on server and client (the editor's live preview renders it in an iframe and re-renders on every keystroke); support `skipIntro` (start already open — `data-wm-open` on its intro button); respect reduced motion through `<MotionConfig reducedMotion="user">` plus CSS, never by branching markup on `useReducedMotion()`; keep its CSS in `@layer components` with its own class prefix; look finished with no photos, one event, a single name, and RSVP closed. Use the `frontend-design` and `emil-design-eng` skills for template work.
* Demo photos for template previews are in `web/public/demo/photos/` (credits in `CREDITS.md`); real sites show the owner's uploads.
