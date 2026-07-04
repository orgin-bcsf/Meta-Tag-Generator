# Threat Model

## Project Overview

This project is a public-facing caption generation SaaS with a React frontend, an Express API, PostgreSQL via Drizzle, Clerk-based authentication, Stripe-backed premium billing, and server-side OpenAI calls for caption generation and audio transcription. The production security posture is shaped mainly by the authenticated API, premium feature gating, and the boundary between each user’s private generated content and every other user.

## Assets

- **User accounts and sessions** — Clerk-authenticated sessions gate premium features and account-linked billing actions. Compromise enables impersonation and use of paid AI features.
- **User-generated content** — video descriptions, generated captions, hashtags, and transcribed audio-derived text may contain unpublished campaign ideas, personal information, or business-sensitive material.
- **Billing state** — Stripe customer IDs, subscription state, portal access, and premium entitlements determine paid feature access and create financial risk if misused.
- **Application secrets and vendor credentials** — database access, Clerk secret key, Stripe connector secrets, and OpenAI credentials would permit direct compromise of core systems if exposed.
- **Service availability and vendor spend** — OpenAI-backed endpoints can create direct cost and capacity impact when abused, even by low-privilege authenticated users.

## Trust Boundaries

- **Browser to API** — all frontend input is untrusted and must be authenticated, authorized, validated, and scoped server-side.
- **Authenticated user to authenticated user** — this is a multi-tenant boundary even if the app has only one visible role today; one signed-in user must never gain access to another user’s generated content or billing state.
- **API to PostgreSQL** — the API has broad DB access; route-level scoping mistakes can expose or corrupt all tenant data.
- **API to Stripe** — the server creates checkout and portal sessions and processes Stripe webhooks; redirect targets and entitlement updates must not trust attacker-controlled input.
- **API to OpenAI** — each generation/transcription request crosses into a paid external service; abuse here can become a cost-amplification and availability problem.
- **Production vs dev-only artifacts** — `artifacts/mockup-sandbox` is considered dev-only unless production reachability is demonstrated and should usually be ignored for production findings.

## Scan Anchors

- **Production API entry points:** `artifacts/api-server/src/index.ts`, `artifacts/api-server/src/app.ts`, `artifacts/api-server/src/routes/*.ts`
- **Highest-risk areas:** `artifacts/api-server/src/routes/captions.ts`, `artifacts/api-server/src/routes/transcribe.ts`, `artifacts/api-server/src/routes/stripe.ts`, `artifacts/api-server/src/middlewares/clerkProxyMiddleware.ts`
- **Data ownership model:** `lib/db/src/schema/captions.ts`, `lib/db/src/schema/users.ts`
- **Frontend surfaces:** `artifacts/caption-generator/src/pages/*.tsx`
- **Usually dev-only:** `artifacts/mockup-sandbox/**`

## Threat Categories

### Spoofing

Protected API endpoints must require a valid Clerk-authenticated session on every request. Host- or proxy-derived identity signals must be treated as trusted only when they come from the deployment edge; user-controlled headers must not be allowed to alter authentication, redirect targets, or Clerk proxy behavior.

### Tampering

Premium access and billing transitions must be driven by trusted server-side state and verified Stripe events, not by client claims. Request bodies that select products, moods, or audio payloads must be validated before they influence downstream vendor calls or stored records.

### Information Disclosure

Generated caption history, descriptions, hashtags, and transcription-derived text are private per-user content unless the product explicitly declares otherwise. All history and account-linked data returned by the API must be scoped to the authenticated user server-side, and errors/logs must avoid exposing secrets or other users’ data.

### Denial of Service

The OpenAI-backed generation and transcription routes are cost-amplifying operations. The production system must enforce effective request-size limits, per-user or per-session rate limits/quotas, and reasonable downstream timeout behavior so a single low-privilege user cannot turn a small subscription payment into disproportionate vendor spend or service degradation.

### Elevation of Privilege

Any future or current tenant separation must be enforced on the server, not inferred from the UI. Database schema and queries must carry enough ownership information to restrict reads and writes to the authenticated principal; otherwise any signed-in user can gain access beyond their intended data boundary.
