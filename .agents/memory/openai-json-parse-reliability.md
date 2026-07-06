---
name: OpenAI JSON output reliability (gpt-4o-mini)
description: Why caption/JSON generation intermittently 500'd and the two-layer fix that makes model JSON parsing robust.
---

# Reliable JSON from gpt-4o-mini

When an endpoint asks gpt-4o-mini for a JSON payload and then `JSON.parse`es the raw text, it will **intermittently fail in production**: the model occasionally emits a trailing comma before a closing `]`/`}` (or wraps output in ```json fences). One bad comma throws, the route returns 500, and the user sees a failed/"slow" generation they have to retry. This is invisible in light testing because it only happens on some completions.

**Fix uses two independent layers (keep both):**
1. Pass `response_format: { type: "json_object" }` on every `chat.completions.create` call (works with `stream: true` too). This strongly biases the model toward valid JSON. Requirement: the prompt must still explicitly mention JSON or the API rejects the request.
2. A tolerant parser before `JSON.parse`: strip ```json fences and remove trailing commas via `text.replace(/,(\s*[}\]])/g, "$1")`. Belt-and-suspenders for the rare case layer 1 still slips.

**Why:** relying on either layer alone left a real production 500 path. json_object isn't a 100% guarantee across all outputs, and a raw parser alone still chokes on fences.

**How to apply:** any route in this repo (captions, and any future OpenAI JSON endpoint) that parses model output as JSON should do both. Watch: the trailing-comma regex can technically alter a `,]`/`,}` sequence *inside* a string value — acceptable data risk here, but don't reuse it where string contents are sensitive; use a real JSON-repair lib instead.
