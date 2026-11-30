# WelcomeMe — Product

## What it is

A self-service platform where anyone can create a personalised website for a special occasion without technical knowledge: engagement, wedding, birthday, anniversary, baby shower, housewarming and other personal events.

**Customer journey:** Sign in (email or Google) → Choose occasion → Select template → Customise → Preview → Publish → Share on WhatsApp → Activate with a one-time payment.

Published sites get their own address — `milind-engagement.welcomeme.in` — and thousands of them are served by one shared application.

## End goal

A scalable SaaS that becomes the go-to place for beautiful event invitation websites — making an online invitation as easy as a social profile:

- professionally designed templates; easy customisation; instant publishing
- a unique URL per customer; WhatsApp-friendly sharing (link previews)
- RSVP and guest management
- a paid activation model
- later: AI-assisted site creation and a template marketplace

Launch scope: **engagement, wedding and birthday** templates. Other occasions exist in the data model and get templates as designs are made.

## Earning model — free preview, one-time activation

1. The customer publishes their site.
2. It is publicly visible for **40 minutes** (`TRIAL_DURATION_MINUTES`).
3. After that it **locks**: visitors see *"This invitation is waiting to be activated by its host. Please check back later or contact the host."*
4. Visits to a locked site are counted, and the owner gets a **digest** email, never one per visit:
   - **What counts:** one visit per browser per site per day. Link-preview bots (WhatsApp, etc.) and the signed-in owner don't count.
   - **When:** the first email (*"3 guests tried to open your invitation"*) goes at the next 5-minute sweep. After that, at most **one summary every 4 hours** (`LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS`, default 4; the email states the interval), and none once the first event is a week past.
   - **What it says:** later summaries lead with the running total (*"11 guests have tried to open your invitation… 4 since our last email, 11 in all since it was locked"*).
   - **On screen:** the same total shows on the owner's dashboard card and next to the *Pay* button.
   - **Trial end:** a one-time *"your free preview has ended"* email also goes out when the trial ends.
5. The owner pays once to activate, and the site stays live for good.

The trial starts at the **first** publish and never restarts — unpublishing and republishing cannot extend it.

### Lifetime, not a subscription

One-time payment per invitation website rather than a yearly plan: an invitation is an occasional purchase and a recurring charge is a poor fit. "Lifetime" is defined as:

- one-time payment, no recurring charges;
- the site stays active indefinitely while the service operates;
- reasonable storage limits (`MAX_MEDIA_PER_SITE`, default 40 photos; 8 MB each);
- an optional paid custom domain later (a second `plans` row).

The price lives in the `plans` table, so it can change without a deploy: **₹199 one-time** (owner's decision, 2026-11-29), changed by an admin at `/admin/pricing`. It is shown on the home page and next to every pay button. Terms, Privacy, Refund (only if an activated invitation does not work, reported within 7 days, or duplicate/failed charges), Delivery and Contact pages are admin-edited, versioned documents — see [06-legal-documents.md](06-legal-documents.md).

## Decisions taken while building V1

| Topic | Decision | Why |
| :-- | :-- | :-- |
| Sign-in | Email + password (verified by a 6-digit emailed code) **and** Google — JSMF's identity model, not Auth.js | Same proven code and token model as JSMF; one account per email (Google links to an existing email account) |
| Site addresses | Subdomains, with `welcomeme.in/s/<slug>` as a permanent fallback | Subdomains need a load balancer on Cloud Run (see architecture); the path form works from day one |
| Photos | Public bucket, unguessable keys | Published pages must be cacheable; trade-off: a locked site's photo still opens by its exact link |
| Visit counting | Browser beacon, once per browser per day | Keeps WhatsApp/Facebook link-preview crawlers out of "someone tried to view" |
| Template content | One shared content model for every template | Switching templates never loses what was typed; one editor serves all designs |
