---
name: Audio/binary uploads with global express.json
description: How to accept binary uploads (e.g. audio for Whisper) despite global express.json middleware
---

# Binary uploads alongside global express.json()

The API server mounts `express.json()` globally in `app.ts` before routers. That is
safe for binary upload routes **as long as the client sends a non-JSON Content-Type**:
`express.json()` only parses `application/json`, so it skips e.g. `audio/webm`.

Pattern for a route that needs the raw body (no multer needed — only `openai` is installed):

```ts
router.post("/captions/transcribe", requireAuth,
  express.raw({ type: ["audio/*", "application/octet-stream"], limit: "25mb" }),
  handler);
```

Then `req.body` is a `Buffer`. For OpenAI Whisper, wrap it with `toFile(req.body, "recording.webm", { type: "audio/webm" })` and call `openai.audio.transcriptions.create({ file, model: "whisper-1" })`.

**Why:** the global JSON parser looks like it would consume every request body, but its
default `type` is `application/json` only. So a route-level `express.raw` with an
`audio/*` type still receives the buffer. If a client ever POSTs binary as
`application/json`, this breaks — keep the client Content-Type as `audio/webm`.

**How to apply:** any future binary/file endpoint on this server can use route-level
`express.raw`/multer without touching the global JSON middleware, provided the client
uses a matching non-JSON Content-Type.

Frontend voice input (MediaRecorder) posts the blob with `credentials: "include"` and
`Content-Type: audio/webm`; premium gating mirrors the caption route (403
`{ error: "premium_required" }` → open pricing modal).
