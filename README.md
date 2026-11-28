# WelcomeMe

**Create your invitation. Share your happiness.**

A self-service platform for personalised event websites — engagements, weddings, birthdays and more. Sign in (email or Google), choose an occasion and a template, fill in your details and photos, publish, and share on WhatsApp. Each site gets its own address (`rahul-birthday.welcomeme.com`), is free for a 2-hour preview, and stays live for good after a one-time activation payment.

Built on the same stack as JSMF, and deployed the same way (Cloud Build → Artifact Registry → Cloud Run, private API behind the web app's proxy).

## Repository layout

```
backend/   NestJS + Prisma API (port 4100) — accounts, sites, photos, RSVPs, activation payments, emails
web/       Next.js app (port 3100) — landing, sign-in, dashboard, editor, and every published site
deploy/    Cloud Build configs (one per Cloud Run service)
docs/      Product, architecture, data model, GCP deployment runbook
```

| Layer | Technology |
| :-- | :-- |
| Frontend | Next.js 16 + TypeScript, Tailwind CSS 4 (shadcn/ui when designs land) |
| Backend | NestJS 11 + TypeScript |
| Database | PostgreSQL (Cloud SQL or Neon) via Prisma 6 |
| Auth | Email + password (code-verified) and Google, RS256 JWT + rotating refresh tokens — JSMF's identity model |
| Storage | Google Cloud Storage (local disk in development) |
| Hosting | Google Cloud Run, Cloud Build triggers |
| Payments | Razorpay (simulated `stub` driver in development) |
| Email | Resend (printed to the log in development) |

## Status

- **Backend: complete for V1.** Sign-in (email/password + Google), templates, site CRUD, slugs, publish/unpublish, photos, the 2-hour trial and lock, visit counting, aggregated "someone tried to view" emails, RSVP, Razorpay activation with webhook and reconciliation.
- **Web: app screens are functional placeholders** — every flow works end to end with plain pages (the editor edits content as JSON); they are replaced one by one when their designs arrive.
- **First real template: Jharokha** (`engagement-royal`) — a royal Indian engagement invitation that opens from a velvet envelope with a wax seal. See it with sample content at `http://localhost:3100/templates/engagement-royal/preview`; design notes in [`web/src/templates/royal-engagement/DESIGN.md`](web/src/templates/royal-engagement/DESIGN.md).

## Run it locally

Prerequisites: Node 20, Docker Desktop.

```bash
# 1. Database (port 5435 — offset from JSMF so both can run)
docker compose up -d postgres

# 2. API
cd backend
cp .env.example .env
npm run keys:generate          # paste the printed values into .env
npm install
npx prisma migrate deploy
npm run db:seed                # plan + templates
npm run start:dev              # http://localhost:4100/api/docs

# 3. Web (new terminal)
cd web
cp .env.example .env.local
npm install
npm run dev                    # http://localhost:3100
```

- Sign up with any email — with `MAIL_DRIVER=log` the 6-digit code is printed in the API terminal.
- Published sites open at `http://<slug>.localhost:3100` (Chrome/Edge/Firefox resolve `*.localhost` locally) and at `http://localhost:3100/s/<slug>`.
- With `PAYMENT_DRIVER=stub`, "Activate" settles instantly through the simulated Razorpay webhook.
- With `PAYMENT_DRIVER=razorpay` and the Razorpay **test** keys in `backend/.env`, "Activate" opens the real Razorpay window: pay with card `4111 1111 1111 1111` (any future expiry, any CVV) or UPI `success@razorpay`. Webhooks can't reach localhost, so the page's verify call is what settles it — exactly the path a buyer's browser takes.
- To test the lock quickly, set `TRIAL_DURATION_MINUTES=1` in `backend/.env`.

Or the whole stack in containers: `docker compose up -d --build`, then `cd backend && npm run db:seed`.

## Tests

```bash
cd backend && npm test && npm run typecheck
cd web && npm run typecheck && npm run lint && npm run build
```

**End-to-end smoke test** — the whole journey (signup code → site → photo → publish → RSVP → lock → owner emails → activation → password reset → delete, 62 checks) against a running API with a real database:

```bash
cd backend
npm run build && node dist/main.js > api.log 2>&1 &     # MAIL_DRIVER=log, PAYMENT_DRIVER=stub
API_LOG=api.log npm run test:e2e
```

It reads the emailed codes from the API's log, and moves one test site's trial end into the past to see it lock. Signup is rate-limited to 4/minute per address, so wait a minute between back-to-back runs. Never point it at production.

## Deploying

See [docs/gcp/02-deployment-guide.md](docs/gcp/02-deployment-guide.md). Read [docs/02-architecture.md](docs/02-architecture.md) first — especially *Wildcard subdomains*, which is the one place WelcomeMe's hosting differs from JSMF's.
