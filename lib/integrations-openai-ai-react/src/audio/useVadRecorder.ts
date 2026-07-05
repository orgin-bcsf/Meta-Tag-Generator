/**
 * React hook for hands-free voice capture using Voice Activity Detection (VAD).
 *
 * It keeps the microphone open, watches the input energy via an AnalyserNode,
 * and automatically:
 *  - starts capturing when the user begins speaking, and
 *  - finalizes the utterance after a configurable window of trailing silence.
 *
 * The consumer receives each completed utterance through `onUtterance` and then
 * calls `resume()` (e.g. after the assistant finishes replying) to listen for
 * the next turn — enabling a natural, phone-call-style conversation loop.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export type VadState = "off" | "listening" | "speaking";

const PREFERRED_MIME_TYPES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/aac",
];

function getSupportedMimeType(): string | undefined {
  for (const mimeType of PREFERRED_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return mimeType;
    }
  }
  return undefined;
}

interface UseVadRecorderOptions {
  /** Fired with the captured audio when a complete utterance is detected. */
  onUtterance: (blob: Blob) => void;
  /** Trailing silence (ms) after speech that finalizes an utterance. */
  silenceMs?: number;
  /** Minimum sustained speech (ms) before an utterance is considered real. */
  minSpeechMs?: number;
  /** Hard cap (ms) for a single utterance to bound cost on runaway input. */
  maxUtteranceMs?: number;
  /** RMS energy threshold (0–1) above which audio counts as speech. */
  threshold?: number;
}

export function useVadRecorder({
  onUtterance,
  silenceMs = 1750,
  minSpeechMs = 300,
  maxUtteranceMs = 30_000,
  threshold = 0.018,
}: UseVadRecorderOptions) {
  const [state, setState] = useState<VadState>("off");

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const dataRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);
  const mimeRef = useRef<string | undefined>(undefined);

  const speechStartRef = useRef<number | null>(null);
  const lastVoiceRef = useRef<number>(0);
  const hadSpeechRef = useRef(false);
  const armedRef = useRef(false);

  const onUtteranceRef = useRef(onUtterance);
  onUtteranceRef.current = onUtterance;

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const finalizeUtterance = useCallback(() => {
    armedRef.current = false;
    stopRaf();
    const recorder = recorderRef.current;
    if (recorder && recorder.state === "recording") {
      recorder.stop(); // onstop emits the blob when hadSpeech is true
    }
  }, [stopRaf]);

  const monitor = useCallback(() => {
    const analyser = analyserRef.current;
    const data = dataRef.current;
    if (!analyser || !data || !armedRef.current) return;

    analyser.getFloatTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      sum += data[i] * data[i];
    }
    const rms = Math.sqrt(sum / data.length);
    const now = performance.now();

    if (rms > threshold) {
      if (speechStartRef.current === null) speechStartRef.current = now;
      lastVoiceRef.current = now;
      if (
        !hadSpeechRef.current &&
        now - speechStartRef.current >= minSpeechMs
      ) {
        hadSpeechRef.current = true;
        setState("speaking");
      }
    } else {
      // A brief blip that never reached minSpeechMs is treated as noise.
      if (speechStartRef.current !== null && !hadSpeechRef.current) {
        speechStartRef.current = null;
      }
      if (
        hadSpeechRef.current &&
        now - lastVoiceRef.current >= silenceMs
      ) {
        finalizeUtterance();
        return;
      }
    }

    if (
      hadSpeechRef.current &&
      speechStartRef.current !== null &&
      now - speechStartRef.current >= maxUtteranceMs
    ) {
      finalizeUtterance();
      return;
    }

    rafRef.current = requestAnimationFrame(monitor);
  }, [threshold, minSpeechMs, silenceMs, maxUtteranceMs, finalizeUtterance]);

  const armRecorder = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    chunksRef.current = [];
    const recorder = mimeRef.current
      ? new MediaRecorder(stream, { mimeType: mimeRef.current })
      : new MediaRecorder(stream);

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const type = mimeRef.current ?? recorder.mimeType ?? "audio/webm";
      const emit = hadSpeechRef.current;
      const blob = new Blob(chunksRef.current, { type });
      chunksRef.current = [];
      hadSpeechRef.current = false;
      speechStartRef.current = null;
      if (emit) onUtteranceRef.current(blob);
    };

    recorderRef.current = recorder;
    speechStartRef.current = null;
    hadSpeechRef.current = false;
    lastVoiceRef.current = performance.now();
    armedRef.current = true;
    recorder.start(100);
    setState("listening");
    rafRef.current = requestAnimationFrame(monitor);
  }, [monitor]);

  /** Open the mic and begin listening for the first utterance. */
  const start = useCallback(async () => {
    if (streamRef.current) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    streamRef.current = stream;
    mimeRef.current = getSupportedMimeType();

    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      await ctx.resume().catch(() => {});
    }
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    audioCtxRef.current = ctx;
    analyserRef.current = analyser;
    sourceRef.current = source;
    dataRef.current = new Float32Array(analyser.fftSize);

    armRecorder();
  }, [armRecorder]);

  /** Re-arm listening for the next turn (call after the assistant replies). */
  const resume = useCallback(() => {
    if (!streamRef.current || armedRef.current) return;
    armRecorder();
  }, [armRecorder]);

  /** Fully end the conversation and release the microphone. */
  const stop = useCallback(() => {
    armedRef.current = false;
    stopRaf();

    const recorder = recorderRef.current;
    if (recorder && recorder.state === "recording") {
      recorder.onstop = null;
      try {
        recorder.stop();
      } catch {
        // Ignore stop races.
      }
    }
    recorderRef.current = null;

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
    dataRef.current = null;

    hadSpeechRef.current = false;
    speechStartRef.current = null;
    setState("off");
  }, [stopRaf]);

  useEffect(() => {
    return () => {
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { state, start, resume, stop };
}
