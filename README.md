# WelcomeMe

**Create your invitation. Share your happiness.**

A self-service platform for personalised event websites — engagements, weddings, birthdays and more. Sign in (email or Google), choose an occasion and a template, fill in your details and photos, publish, and share on WhatsApp. Each site gets its own address (`rahul-birthday.welcomeme.in`), is free for a 2-hour preview, and stays live for good after a one-time activation payment.

Built on the same stack as JSMF, and deployed the same way (Cloud Build → Artifact Registry → Cloud Run, private API behind the web app's proxy).

## Repository layout

```
backend/   NestJS + Prisma API (port 4100) — accounts, sites, photos, RSVPs, activation payments, emails
web/       Next.js app (port 3100) — landing, sign-in, dashboard, editor, and every published site
deploy/    Cloud Build configs (one per Cloud Run service)
docs/      Product, architecture, data model, security, operations, GCP infrastructure (index: docs/README.md)
video/     Marketing video (Remotion): records the real templates and renders the vertical ad (see video/README.md)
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
- **The studio** — `http://localhost:3100/create`: choose the occasion, choose a design (each shown live), answer five short questions while the real invitation updates beside them, then sign up right there and land in the editor. No account is needed until saving; the draft and photos wait in the browser. The editor (`/dashboard/sites/<id>`) has every section as plain fields, saves automatically, and keeps the live preview alongside; publishing, activation, sharing and replies live there too. Design notes: [`web/src/studio/DESIGN.md`](web/src/studio/DESIGN.md).
- **Templates** — each is a real design with its own concept, opening moment and palettes, in `web/src/templates/<name>/` (see its `DESIGN.md`). Preview any of them with sample content at `/templates/<key>/preview`:

  | Occasion | Template | Key |
  | :-- | :-- | :-- |
  | Engagement | Jharokha — velvet envelope and wax seal | `engagement-royal` |
  | Engagement | Mehendi — a henna mandala that hides the couple's initials | `engagement-mehendi` |
  | Engagement | Anguthi — two rings glide in and interlock, names engraved inside | `engagement-anguthi` |
  | Engagement | Bandhani — dye floods white cloth, tie-dye dots appear (sagai, chunri) | `engagement-bandhani` |
  | Engagement | Instant — an instant photo develops, names handwritten on its border | `engagement-instant` |
  | Wedding | Kolam — a rice-flour kolam in one continuous line, Kanjeevaram silk | `wedding-kolam` |
  | Wedding | Phulkari — a bagh that stitches itself, names embroidered | `wedding-phulkari` |
  | Wedding | Banarasi — brocade weaves itself, names in zari | `wedding-banarasi` |
  | Wedding | Noor — girih tilework assembles under a crescent (nikah, walima) | `wedding-noor` |
  | Wedding | Kasavu — ivory handloom, one gold line threads the whole page | `wedding-kasavu` |
  | Birthday | Neon Night — a neon sign that flickers on | `birthday-neon` |
  | Birthday | Balloon Pop — pop the balloons to reveal the party | `birthday-balloons` |
  | Birthday | Scratch Card — scratch the foil to win an evening with the birthday person | `birthday-scratch` |
  | Birthday | Milestone — a brass year counter rolls from the birth year to now (60th, 75th, 80th) | `birthday-milestone` |
  | Birthday | Crayon — a child's crayon drawing draws itself in a school drawing book | `birthday-crayon` |
  | Anniversary | Silver Screen — curtains part on a 70s title card | `anniversary-cinema` |
  | Anniversary | Gramophone — a record slides from its sleeve, names on the spinning label | `anniversary-gramophone` |
  | Anniversary | Banyan — growth rings appear one per year, initials carved at the heart | `anniversary-banyan` |
  | Anniversary | Taare — stars join into the couple's initials on the sky of their wedding night | `anniversary-taare` |
  | Anniversary | Varmala — two flower garlands swing in and are exchanged again (25th, 50th) | `anniversary-varmala` |
  | Baby shower | Lullaby — a felt crib mobile you can swing | `babyshower-lullaby` |
  | Baby shower | Valaikappu — glass bangles slide onto the stack one by one (valaikappu, seemantham, godh bharai) | `babyshower-valaikappu` |
  | Baby shower | Godh — blessings drop into a silk pallu, her name woven into the border (godh bharai, dohale jevan) | `babyshower-godh` |
  | Baby shower | Sweater — nani's woollen sweater knits itself, the parents' initials knitted in | `babyshower-knit` |
  | Baby shower | Aangan — tiny clothes pegged on a terrace clothesline, names block-printed on them | `babyshower-clothesline` |
  | Housewarming | Toran — the front door swings open on griha pravesh | `housewarming-toran` |
  | Housewarming | Ubaal — milk boils over in a brass pot in the new kitchen | `housewarming-ubaal` |
  | Housewarming | Chaabi — a brass key turns in an old padlock, names punched on the key tag | `housewarming-chaabi` |
  | Housewarming | Naksha — the floor plan draws itself and the rooms fill with colour | `housewarming-naksha` |
  | Housewarming | Naam — a signwriter's brush paints the house name on the gate nameplate | `housewarming-nameplate` |
  | Something else | Diya — light the first lamp and the courtyard follows | `other-diya` |
  | Something else | Chitthi — a blue inland letter is postmarked and unfolds into the invitation | `other-chitthi` |
  | Something else | Ticket — an old card railway ticket is date-stamped and punched, from your home to the venue | `other-ticket` |
  | Something else | Akashvani — the family valve radio warms up and tunes in to the announcement | `other-radio` |
  | Something else | Patang — a kite climbs off the rooftop with the hosts' initials painted on it | `other-patang` |

- **Sign-in and forgot-password pages** are still functional placeholders until their designs arrive.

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
npm run db:seed                # plan + templates (the API also syncs them on every start)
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

Start the API with `MAIL_DRIVER=log` for this run (local `.env` sends real email through Resend). It reads the emailed codes from the API's log, and moves one test site's trial end into the past to see it lock. Signup is rate-limited to 4/minute per address, so wait a minute between back-to-back runs. Never point it at production.

## Production

Live at **https://welcomeme.in** (invitations at `https://<slug>.welcomeme.in`), on GCP project `welcomeme-prod`. Push to `main` deploys. All docs are indexed in [docs/README.md](docs/README.md): what runs is in [docs/gcp/01-infrastructure.md](docs/gcp/01-infrastructure.md), day-to-day tasks in [docs/05-operations.md](docs/05-operations.md), and building it from scratch in [docs/gcp/02-deployment-guide.md](docs/gcp/02-deployment-guide.md). Read [docs/02-architecture.md](docs/02-architecture.md) first — especially *Wildcard subdomains*, which is the one place WelcomeMe's hosting differs from JSMF's.
