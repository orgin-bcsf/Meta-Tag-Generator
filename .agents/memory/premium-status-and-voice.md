---
name: Premium status caching & voice input gotchas
description: Why per-user status endpoints must be no-store, and cross-browser/iframe mic pitfalls for the AutoCaption app
---

## Per-user status endpoints must be `Cache-Control: no-store`

Express `res.json()` sets an ETag but NO `Cache-Control`. For an authenticated,
per-user endpoint whose value changes (e.g. `GET /stripe/subscription-status`
returning `{isPremium}`), the browser revalidates and can serve stale/304
responses, so a user who just became premium is intermittently still seen as
`isPremium:false` — silently gating premium-only actions (generate, voice)
behind the paywall.

**Rule:** any endpoint returning per-user entitlement/session state must set
`res.setHeader('Cache-Control','no-store')`.
**Why:** observed 304s on subscription-status made premium detection flaky; an
e2e test that redirected to pricing on a premium account went away once no-store
was added.
**How to apply:** whenever you add an authenticated GET that returns state that
can change (billing, feature flags, quotas), add no-store.

## Voice input (MediaRecorder → OpenAI transcription)

The mic feature is NOT the Web Speech API — it records audio with MediaRecorder
and POSTs it to `/captions/transcribe` (OpenAI `gpt-4o-mini-transcribe`, premium-gated).

- Don't hardcode `audio/webm`. Pick a supported container via
  `MediaRecorder.isTypeSupported` (Chromium → webm/opus, Safari → mp4/aac), use
  `recorder.start(1000)` (timeslice) so chunks flush reliably, and send the
  actual blob mime type. Backend maps incoming Content-Type → filename/type for `toFile`.
- Never silently `return` on an empty blob — always toast, or the feature looks dead.
- **iframe mic:** `getUserMedia` inside the Replit preview / canvas iframe is
  often blocked (needs `allow="microphone"` delegation). Real "mic not detecting"
  reports are frequently just the embedded preview — tell users to test in the
  published app / a real browser tab. Surface distinct toasts for
  NotAllowedError / NotFoundError / NotReadableError so the cause is visible.

## Voice-to-voice playback: AudioContext must be resumed

The voice-chat playback (`useAudioPlayback`) creates its `AudioContext` *after*
`await stopRecording()` and other awaits — i.e. outside the synchronous user
gesture. Browsers then create the context in the `suspended` state and it never
produces sound, so the assistant's spoken reply is silent even though transcript
text streams in fine.
**Rule:** after creating an AudioContext that isn't opened directly inside a
click handler, call `await ctx.resume()` (and defensively `ctx.resume()` before
pushing samples).
**How to apply:** any streamed/worklet audio playback kicked off after awaits.

## Multi-language transcription

`gpt-4o-mini-transcribe` auto-detects language when `language` is omitted. To let
users force one, pass an ISO-639-1 code — but allowlist it server-side and omit
when not in the set (don't pass arbitrary query values to the vendor).
