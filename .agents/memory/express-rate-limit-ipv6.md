---
name: express-rate-limit v8 IPv6 keyGenerator
description: Why custom rate-limit keyGenerators that reference req.ip throw at startup and how to fix.
---

# express-rate-limit v8 custom keyGenerator + IPv6

Any custom `keyGenerator` that returns `req.ip` (even as a fallback) makes express-rate-limit v8 throw a `ValidationError` with code `ERR_ERL_KEY_GEN_IPV6` when `rateLimit()` is called at module load.

**Why:** v8 validates that raw IPv6 addresses are normalized before being used as a key; an un-normalized IPv6 can be varied to bypass the limit. The error is logged at startup but is **non-fatal** — the server still binds and serves — so it is easy to miss unless you read the workflow logs after a restart.

**How to apply:** import `ipKeyGenerator` from `express-rate-limit` and wrap the IP fallback: `return req.ip ? ipKeyGenerator(req.ip) : "anonymous"`. When the key is a user id (routes behind auth), the IP branch never runs anyway, but the validator still inspects the function, so the wrap is required to silence the error. Note the workflow log file in `/tmp/logs` is only refreshed by `refresh_all_logs`, not automatically after `restart_workflow` — refresh before grepping for startup errors.
