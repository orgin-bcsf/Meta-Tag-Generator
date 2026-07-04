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
test-mode / development-scoped.
**Why it matters:** for the published app to take *real* payments, the user must
enter live keys (`pk_live_`/`sk_live_`) in the **Publish pane** — code needs no
change. Replit copies products/prices from dev Stripe to prod Stripe on deploy.
Without live keys the app still deploys, but checkout won't charge real cards.

**DB — Replit Postgres.** `DATABASE_URL` (+ `PG*`) are managed secrets shared
across dev/prod, so schema pushed in dev is already present in prod. Drizzle uses
parameterized queries; the URL is never exposed to the frontend.

**Secrets are global** (not environment-scoped), so all of the above are present
in production automatically once set in dev.
