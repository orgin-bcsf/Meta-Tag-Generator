---
name: Free-tier metering & startup Stripe price creation
description: How to meter cost-amplifying AI endpoints (free-trial quota) and how to idempotently create Stripe prices at server startup, without races or bypass.
---

# Metering AI generation quota (free trial)

Consume quota with a SINGLE conditional UPDATE, before the AI call — never check-then-increment in two steps, and never increment only after completion.

- Pattern: `UPDATE users SET free_generations_used = free_generations_used + 1 WHERE clerk_id=? AND is_premium=false AND free_generations_used < :limit RETURNING *`. No row returned ⇒ limit reached ⇒ 403.
- **Why:** check-then-increment is a TOCTOU race (concurrent requests all pass the pre-check and over-grant). Incrementing only after a stream completes lets a client disconnect mid-stream, receive most of the content, and avoid spending quota — a metering bypass and OpenAI-cost-amplification vector.
- **How to apply:** semantics are charge-on-attempt (credit consumed even if the AI call later fails). Acceptable for a small free funnel; if you ever need refund-on-failure, do a bounded compensating decrement, but prefer not to reintroduce a race. Applies to both the JSON and NDJSON streaming caption routes.

# Streaming client must detect silent end

NDJSON/stream consumers must treat "reader ended without an explicit done message" as an error (surface a toast), not a silent no-op. Track a `finished` flag set only on the `done` event; if the read loop exits with `finished===false`, throw.

# Idempotent Stripe price creation at startup

When auto-creating a price on boot (e.g. add an annual price to the premium product):
- Target ONLY the product that backs the existing monthly recurring price (find via `prices.list({type:'recurring'})` → the `month` price's `.product`). Do not iterate all active products and mutate them.
- Guard with a `hasYearly` check AND pass a deterministic Stripe `idempotencyKey` (e.g. `capgen-annual-price-${productId}-${amount}`) to `prices.create`.
- **Why:** autoscale runs multiple instances that all execute startup code concurrently; without an idempotency key they create duplicate prices. Scanning every product risks mutating unrelated SKUs in the account.
