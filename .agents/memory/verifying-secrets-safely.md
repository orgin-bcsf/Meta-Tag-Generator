---
name: Verifying a secret's value without leaking it
description: How to validate an API-key secret (length + live API check) without printing it, and a gotcha where the inline secret prompt truncated a long key.
---

# Verifying a secret without leaking it

When a secret-based API call fails with an auth error and you need to know whether the
stored secret is actually valid (not just present), do this instead of printing the value:

1. Restart the workflow so its process picks up the latest secret.
2. Read the value from the restarted process's environ and measure/length-check or curl with it,
   piping directly (no shell variable, no echo of the value):
   - Length: `tr '\0' '\n' < /proc/<pid>/environ | grep '^KEY=' | sed 's/^KEY=//' | tr -d '\n' | wc -c`
   - Live check: pipe the same into a temp file and use it in a `curl` Authorization header; print only HTTP status + parsed error code, never the key.

**Why:** `viewEnvVars` only reports existence, not validity or length. The code_execution
sandbox does not expose `process.env`, and the bash tool's own env can lag behind newly-set
secrets — the freshly-restarted workflow process is the source of truth.

**How to apply:** Use `wc` on the piped value (an integer count is not affected by Replit's
output redaction, unlike echoing a shell variable) to distinguish a genuinely short/truncated
key from a redaction artifact.

## Gotcha: Replit managed OpenAI proxy rejects whisper-1

The Replit AI Integrations OpenAI proxy returns `400 UNSUPPORTED_MODEL` for `whisper-1`.
For speech-to-text through the proxy use `gpt-4o-mini-transcribe` with `response_format: "json"`
(that model only supports the `json` response format). Chat with `gpt-4o-mini` works fine.
To point the OpenAI SDK at the proxy, set `apiKey: AI_INTEGRATIONS_OPENAI_API_KEY` and
`baseURL: AI_INTEGRATIONS_OPENAI_BASE_URL` (both auto-provisioned by setupReplitAIIntegrations).

## Gotcha: inline secret prompt truncated a long key

The `requestEnvVar` inline paste repeatedly stored a truncated key (arrived as 10, then 14
chars for a ~100+ char OpenAI key). When a long secret keeps coming through truncated, stop
re-requesting via the prompt and have the user set it via the Replit **Secrets** tab in the
GUI, where they can see and confirm the full value.
