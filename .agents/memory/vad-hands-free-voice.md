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
