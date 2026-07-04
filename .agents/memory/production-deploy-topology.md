---
name: Production deploy topology (caption-generator)
description: How auth, payments, DB, and secrets map to production for this two-artifact app
---

# Production readiness map

Two artifacts deploy together under one autoscale deployment (root `.replit`
`deploymentTarget = "autoscale"`, `router = "application"`):
- `api-server` — Express, built to `dist/index.mjs`, health check `/api/healthz`.
- `caption-generator` — Vite SPA, served static with `/* -> /index.html` rewrite.

**Auth — Replit-managed Clerk.** Frontend derives the key at runtime via
`publishableKeyFromHost(...)` + `VITE_CLERK_PROXY_URL`; backend uses
`CLERK_SECRET_KEY` / `CLERK_PUBLISHABLE_KEY`. Because it's host-derived, **no
per-environment Clerk key mapping is needed** — it just works on the prod domain.

**Payments — connector-based Stripe (NOT env keys).** There is no
`STRIPE_SECRET_KEY` secret; the server talks to Stripe through the Replit
connector (`REPLIT_CONNECTORS_HOSTNAME`, `REPL_IDENTITY`). The dev connection is
a Stripe **sandbox** (test mode). Test with card `4242 4242 4242 4242`.
**Going live (current flow — NO key copy/paste):** in the Publish pane, click
**Install Stripe app** → this opens the Replit Integrated Payments Marketplace
app → pick the **live** Stripe account → complete Stripe KYB if the account
isn't activated → return to Replit and Publish. The app provisions production
keys automatically; the old copy/paste `pk_live_`/`sk_live_` flow is deprecated
(legacy pasted connections still work).
**Why it matters:** don't tell users to fetch/paste live keys from the Stripe
dashboard — that guidance is stale. Route them to Publish → Install Stripe app.

**DB — Replit Postgres.** `DATABASE_URL` (+ `PG*`) are managed secrets shared
across dev/prod, so schema pushed in dev is already present in prod. Drizzle uses
parameterized queries; the URL is never exposed to the frontend.

**Secrets are global** (not environment-scoped), so all of the above are present
in production automatically once set in dev.
