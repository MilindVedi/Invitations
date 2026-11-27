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
* The web UI is a placeholder until the real designs arrive — do not invest in styling; keep pages functional.
