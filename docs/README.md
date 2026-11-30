# WelcomeMe documentation

Start with the product, then the architecture. Use the GCP folder for anything about production.

## Product and system

| Doc | Read it for |
| :-- | :-- |
| [01-product.md](01-product.md) | What WelcomeMe is, who it's for, the free preview and activation, product decisions |
| [02-architecture.md](02-architecture.md) | How the system fits together: one web app for every site, auth, trial and lock, payments, background work, media |
| [03-data-model.md](03-data-model.md) | Tables and why they look the way they do; **no hard deletes**, the audit log, CHECK constraints |
| [04-security.md](04-security.md) | Security controls layer by layer, and the open gaps in priority order |
| [05-operations.md](05-operations.md) | Runbook: deploys, rollbacks, env changes, re-seeding, logs, health checks, common incidents |
| [06-legal-documents.md](06-legal-documents.md) | Terms, Privacy, Refund, Delivery and Contact as versioned, admin-edited documents; acceptances; the admin panel and pricing |
| [07-admin-insights.md](07-admin-insights.md) | The admin dashboard (users, invitations, visits, RSVPs, payments, a timeline per user) and the ₹1 payment test at `/test-a-payment` |

## Production on Google Cloud (`docs/gcp/`)

| Doc | Read it for |
| :-- | :-- |
| [gcp/01-infrastructure.md](gcp/01-infrastructure.md) | **What is live:** every GCP resource, the request paths, deploy pipeline, IAM, capacity, cost, known gaps, change log |
| [gcp/02-deployment-guide.md](gcp/02-deployment-guide.md) | **How to build it:** phase-by-phase commands, from APIs to the load balancer and verification |
| [gcp/03-secrets-and-env.md](gcp/03-secrets-and-env.md) | Every environment variable and secret, per service, with production values |

## Code-level design notes

| Doc | Read it for |
| :-- | :-- |
| [../AGENTS.md](../AGENTS.md) | Repo conventions: module layout, env vars, the no-hard-delete rule, template rules |
| [../web/src/studio/DESIGN.md](../web/src/studio/DESIGN.md) | The create flow and editor |
| `web/src/templates/<name>/DESIGN.md` | Each invitation template's concept and tokens |

## Keeping these current

Each change updates its doc in the same commit:
- a cloud resource, IAM grant or pipeline step → `gcp/01-infrastructure.md` (inventory and change log) and `gcp/02-deployment-guide.md`;
- an env var → `gcp/03-secrets-and-env.md` (plus `backend/src/config/env.ts` and `.env.example`);
- a schema rule → `03-data-model.md`;
- a security control or gap → `04-security.md`;
- a new routine task → `05-operations.md`.
