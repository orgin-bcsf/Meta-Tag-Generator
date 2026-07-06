---
name: Hands-free VAD voice conversation loop
description: How the auto-listen / auto-stop voice loop is structured and the non-obvious hang-up requirement
---

## Turn loop shape

Hands-free voice chat (phone-call style, no manual Stop) is built from a VAD
recorder hook that keeps ONE mic stream open across turns and re-creates a
MediaRecorder per utterance. Loop: arm → detect speech (RMS over threshold +
minSpeechMs) → finalize on trailing silence (~1.75s) → emit blob → the component
pauses listening while the assistant thinks/speaks → on stream `onComplete`,
re-arm for the next turn. Listening is intentionally paused during the AI reply
(no barge-in) to avoid the assistant's own audio feeding back into the mic;
`echoCancellation/noiseSuppression/autoGainControl` are also enabled.

## Hang-up must abort AND halt playback

**Rule:** "End conversation" must (1) stop the VAD/mic, (2) abort any in-flight
streaming request, and (3) halt already-queued audio playback. Stopping only the
mic is not enough — an in-flight response will keep talking after the user hangs
up.
**Why:** the streaming hook aborts the fetch but the AudioWorklet has its own
queued PCM; you must post a `clear` to the worklet (exposed as a `stopStream`
that aborts + clears) or the reply plays on past hang-up.
**How to apply:** any push-to-worklet streaming playback needs an explicit
stop/clear wired into the end/cancel path, not just fetch abort.

## Server: don't block the spoken reply on display-only Whisper

**Rule:** the voice-chat turn uses `gpt-audio` which takes the user's audio
directly as `input_audio` — it does NOT need a text transcript. The Whisper
`speechToText` call is purely to show the user's words in the chat log, so it
must run CONCURRENTLY with the `gpt-audio` reply stream, not be awaited before
it. Awaiting it first added ~2-3s to time-to-first-audio every turn.
**Why:** the transcription is a serial cost on the critical path for no reason;
parallelizing removes it from perceived latency. Fire it as a promise that
sends its `user_transcript` SSE event on resolve (with its own `.catch`).
**How to apply:** on a NORMAL finish, `await` the transcription promise before
`res.end()` so a late `user_transcript` isn't written after the stream closes
(and guard `send()` with `!res.writableEnded`). On an ABORTED turn (client
disconnect / deadline), do NOT await it — tear down immediately, or a disconnect
keeps the request + paid work alive until Whisper returns.
