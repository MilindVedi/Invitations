# Agent Rules & Preferences

## Cloud Resources
* **NEVER** delete any cloud resources (Cloud Run services, databases, buckets, load balancers, DNS records, webhooks, etc.) without asking for the user's explicit permission first. Explain what would be deleted and wait for confirmation.
* If WelcomeMe shares a GCP project with JSMF, never modify JSMF's resources (its Cloud Run services, secrets, buckets, triggers, service accounts). WelcomeMe resources are all prefixed `welcomeme-` / `WELCOMEME_`.

## JSMF is reference only
* The JSMF repository (`../JSMF/JSMF`) is a separate project used only as a reference for patterns and deployment. Never edit, commit to, or run write commands in it.

## Conventions
* Backend: NestJS modules under `backend/src/modules/<area>/{domain,application,http,infrastructure}`. Pure business rules live in `domain/` and are unit-tested without a database.
* Every new env var is validated in `backend/src/config/env.ts` and documented in `backend/.env.example` and `docs/gcp/03-secrets-and-env.md`.
* Schema changes: edit `backend/prisma/schema.prisma`, then `npx prisma migrate dev --name <change>` (needs the local Postgres from `docker compose up -d postgres`).
* The app UI (landing, sign-in, dashboard, editor) is a placeholder until its designs arrive — do not invest in styling there; keep pages functional.
* Invitation templates are real designs: one folder per template in `web/src/templates/<name>/` with a `DESIGN.md` (concept, tokens, rejected defaults), registered in `web/src/templates/registry.tsx` with demo data for `/templates/<key>/preview`, and a matching `key` in `backend/src/modules/templates/domain/catalogue.ts`. Templates read only `InvitationContent` (through a model function) and keep their own palettes and copy in a config file. Use the `frontend-design` and `emil-design-eng` skills for template work.
