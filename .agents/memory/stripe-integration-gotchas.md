---
name: Stripe integration gotchas (CapGen)
description: Non-obvious rules for the connector-synced Stripe integration — product sync lag, webhook retry-safety, and credit-grant atomicity.
---

# Stripe integration gotchas

## Products/prices come from a synced `stripe.*` Postgres schema, not live Stripe
The `/api/stripe/products` endpoint reads `stripe.products` / `stripe.prices` (populated by the Stripe connector's sync pipeline), **not** the live Stripe API. When code creates a product/price at runtime (e.g. `ensureAgencyPrice` / `ensureAnnualPrice` at server startup), it appears in Stripe immediately but shows up in the endpoint only **after the connector syncs** (a few seconds of lag).

**How to apply:** After adding a new SKU via a startup `ensure*` call, don't assume `/products` returns it instantly. If a test right after restart shows the product missing, wait/re-query — verify against `stripe.products` in the DB before assuming a bug. Frontend that lists tiers must tolerate a not-yet-synced product.

## Webhook app-logic failures must return non-2xx so Stripe retries
The webhook route has two stages: (1) signature verify + connector sync, (2) app-specific entitlement/credit updates. **Do NOT swallow stage-2 errors and return 200** — that permanently desyncs paid state (Stripe won't retry). Stage 1 failure → 400 (bad signature). Stage 2 failure → 500 so Stripe retries.

**Why:** A transient DB error during entitlement/credit grant otherwise leaves the user unpaid-but-charged with no retry. Both subscription activation and credit granting are idempotent, so retries are safe.

## Credit grant must be idempotent AND atomic in one transaction
Granting purchased credits = insert idempotency marker (`creditGrants`, sessionId PK, `onConflictDoNothing`) **and** increment `users.credits` in a **single `db.transaction`**. Never do the marker insert and the increment as two separate ops: a crash between them marks the purchase processed forever while granting zero credits (permanent paid-credit loss). See `storage.grantPurchasedCredits`.

## Free trials must be gated server-side against trial farming
Subscription checkout applies `trial_period_days` **only if the customer has never had any subscription** (check `subscriptions.list({status:'all'})`), and blocks a new checkout entirely (409) if a live subscription exists. Downgrade-on-cancel must first check for other active/trialing subscriptions before setting `isPremium=false` — a cancelled duplicate must never strip premium from a still-paying user.

**Why:** An unconditional trial on every checkout lets one account restart free trials forever (unlimited AI spend), and customer-level downgrade can wrongly de-premium a paying user.

## Quota consumption is atomic conditional-UPDATE (no TOCTOU)
Free-generation and credit consumption use single conditional `UPDATE ... WHERE`(`freeGenerationsUsed < limit` / `credits > 0`) returning the row — never read-then-write. Preserve this pattern for any new metered resource.
