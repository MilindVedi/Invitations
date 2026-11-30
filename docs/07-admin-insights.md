# Admin dashboard and the payment test

Everything an admin (an account in `ADMIN_EMAILS`) can see about how WelcomeMe is doing, and the ₹1 payment test. All of it is read-only except the test payment itself. Legal documents and pricing are in [06-legal-documents.md](06-legal-documents.md).

## Pages

| Page | Shows |
| :-- | :-- |
| `/admin` **Overview** | For 7 days, 30 days, 90 days, 1 year or all time (India days):<br>**Money:** revenue after refunds, share of checkouts paid, invitations activated, ₹1 tests.<br>**Invitations:** created, first published, in free preview now, locked now.<br>**Guests:** visits, visits to locked invitations, RSVP replies and guests coming, emails sent or failed.<br>**People:** sign-ups, people who signed in.<br>Charts per day (per month past ~3 months) of visits, payments received, sign-ups and publishes. A red banner links to payments when an order needs review |
| `/admin/payments` | Every order, newest first: number, status, amount, refunds, buyer (linked), invitation, method, Razorpay payment id, review reason. Filter by status or search by buyer, email, address or `WM-` number. ₹1 tests are hidden unless ticked |
| `/admin/users` | Every account, newest first: invitations, amount paid, how they signed up, when they joined and last signed in. Searchable |
| `/admin/users/<id>` | One person: their invitations (visits, locked visits, RSVPs, photos), payments, legal acceptances, and **a timeline of what they did**: signed up, verified, created, published, activated or deleted invitations, opened checkouts, paid, accepted documents, plus every audit-log entry about them or their invitations and orders |
| `/admin/sites` | Every invitation: owner, state (draft, trial, locked, active), visits, locked visits, RSVPs, template, dates. Newest first or most visited |
| `/test-a-payment` | The ₹1 payment test (below) |

## What the numbers mean

- **Visits** are one per browser per invitation per day, not counting link-preview bots or the signed-in owner (`VisitBeacon` → `site_daily_visits`).
- **Revenue** is paid orders (`PAID`, `PARTIALLY_REFUNDED`, `REFUNDED`) by payment date, minus refunds processed in the period. ₹1 tests are never included. The "Payments received" chart is before refunds.
- **Checkouts paid** is the share of orders opened in the period that got paid. A buyer who clicks Pay twice within 30 minutes reuses one order, so double clicks don't lower it.
- **Locked now** is published, preview over and not paid: the invitations whose guests see "waiting to be activated".

## Privacy

Admins see owners' names and emails, because they run the business. The dashboard never returns guest details (RSVP names, phones, messages) or invitation text, only counts. Every admin request is in the request log with the admin's user id.

## The ₹1 payment test (`/test-a-payment`)

JSMF's `/testapayment`, adapted. **Pay ₹1** opens the **live** Razorpay checkout through the same code a buyer's activation uses (`ActivationService.openCheckout`). The payment is then recorded by whichever arrives first: the page's verify call, the webhook, or the 5-minute check.

- **What it is:** an ordinary order on the `PAYMENT_TEST` plan (₹1, created on API start by `syncCatalogue`) with no site.
- **What it does not do:** settling it activates nothing and sends no receipt.
- **Reuse:** a second click within 30 minutes resumes the same order, as for activation.
- **What the page shows** for the last 15 tests:
  - status and the Razorpay payment id;
  - **which path recorded it** (page, webhook or 5-minute check);
  - **which webhooks arrived**.
  If a paid test shows no webhook after a few minutes, Razorpay's webhook secret doesn't match `WELCOMEME_RAZORPAY_WEBHOOK_SECRET`: those deliveries are rejected and never stored.
- **Testing refunds:** refund the test payment in the Razorpay dashboard and refresh. A `refund.processed` webhook should appear and the status becomes refunded.
- **Records stay clean:**
  - tests are marked by their plan, so revenue, conversion and the payments list leave them out;
  - they keep the usual audit trail and no-hard-delete rules;
  - unpaid ones expire through the normal 5-minute check.

## API (all `@Roles('ADMIN')`)

| Method | Path | Returns |
| :-- | :-- | :-- |
| GET | `admin/insights/overview?range=7d\|30d\|90d\|365d\|all` | Headline numbers and the per-bucket series |
| GET | `admin/insights/payments?page&search&status&tests` | Orders, 25 per page |
| GET | `admin/insights/users?page&search` | Accounts, 25 per page |
| GET | `admin/insights/users/:id` | One account with sites, orders, acceptances and timeline |
| GET | `admin/insights/sites?page&search&sort=recent\|views` | Invitations, 25 per page |
| GET | `admin/payment-test` | The last 15 ₹1 tests with how each was recorded and their webhooks |
| POST | `admin/payment-test/checkout` | Start or resume a ₹1 test checkout (5 a minute) |

## Code

- **Backend:** `backend/src/modules/analytics/`
  - `domain/range.ts` holds the periods and India-day buckets, unit-tested in `range.spec.ts`;
  - `application/insights.service.ts` holds the queries;
  - `http/admin-insights.controller.ts` holds the routes.
- **Payment test:** `billing/domain/plans.ts`, `billing/application/payment-test.service.ts` and `billing/http/admin-payment-test.controller.ts`.
- **Web:**
  - `web/src/app/admin/{page,payments,users,users/[id],sites}`;
  - `web/src/app/test-a-payment`;
  - `components/admin/{bar-chart,list-controls}.tsx`;
  - `lib/api/{insights,payment-test}.ts`.
- **End to end:** the "Legal documents & admin" section of `backend/scripts/e2e-smoke.mjs`.
