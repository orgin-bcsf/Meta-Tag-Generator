import { useCallback, useRef, useState } from "react";
import {
  useVadRecorder,
  useVoiceStream,
} from "@workspace/integrations-openai-ai-react";
import { Mic, Phone, PhoneOff, AudioLines, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type Role = "user" | "assistant";
interface ChatMessage {
  role: Role;
  text: string;
}

const PROFILES = [
  { id: "professional", label: "Natural Professional", desc: "Clear & polished" },
  { id: "energetic", label: "High-Energy Creator", desc: "Bright & upbeat" },
  { id: "calm", label: "Calm / Smooth", desc: "Warm & relaxed" },
] as const;

type ProfileId = (typeof PROFILES)[number]["id"];

type Status = "idle" | "listening" | "thinking" | "speaking";

interface VoiceChatCoreProps {
  /** Endpoint that streams the voice response (without the `?voice=` query). */
  endpoint: string;
  /** Public URL to the audio-playback AudioWorklet module. */
  workletPath: string;
  className?: string;
}

type VadHandle = ReturnType<typeof useVadRecorder>;

export function VoiceChatCore({
  endpoint,
  workletPath,
  className,
}: VoiceChatCoreProps) {
  const { toast } = useToast();
  const [profile, setProfile] = useState<ProfileId>("professional");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [active, setActive] = useState(false);

  const activeRef = useRef(false);
  const profileRef = useRef<ProfileId>(profile);
  profileRef.current = profile;
  const assistantStartedRef = useRef(false);
  const vadRef = useRef<VadHandle | null>(null);

  const stopStreamRef = useRef<(() => void) | null>(null);

  const endConversation = useCallback(() => {
    activeRef.current = false;
    setActive(false);
    vadRef.current?.stop();
    stopStreamRef.current?.();
    assistantStartedRef.current = false;
    setStatus("idle");
  }, []);

  const { streamVoiceResponse, stopStream } = useVoiceStream({
    workletPath,
    onUserTranscript: (text) => {
      const trimmed = text.trim();
      if (trimmed) setMessages((m) => [...m, { role: "user", text: trimmed }]);
    },
    onTranscript: (_delta, full) => {
      setStatus("speaking");
      setMessages((m) => {
        if (assistantStartedRef.current && m.length > 0) {
          const copy = m.slice();
          copy[copy.length - 1] = { role: "assistant", text: full };
          return copy;
        }
        assistantStartedRef.current = true;
        return [...m, { role: "assistant", text: full }];
      });
    },
    onComplete: () => {
      assistantStartedRef.current = false;
      if (activeRef.current) {
        setStatus("listening");
        vadRef.current?.resume();
      } else {
        setStatus("idle");
      }
    },
    onError: (err) => {
      assistantStartedRef.current = false;
      const rateLimited = /\b429\b/.test(err.message);
      toast({
        variant: "destructive",
        title: rateLimited ? "Demo limit reached" : "Voice chat failed",
        description: rateLimited
          ? "You've used up the free voice demo for now. Create a free account to keep talking."
          : "Something interrupted the conversation. Please try again.",
      });
      if (rateLimited) {
        endConversation();
      } else if (activeRef.current) {
        setStatus("listening");
        vadRef.current?.resume();
      } else {
        setStatus("idle");
      }
    },
  });

  const vad = useVadRecorder({
    // Snappier turn-taking: finalize the user's turn after ~1s of silence
    // instead of the default ~1.75s so the AI starts replying sooner.
    silenceMs: 1000,
    onUtterance: async (blob) => {
      if (!activeRef.current) return;
      if (blob.size === 0) {
        vadRef.current?.resume();
        return;
      }
      setStatus("thinking");
      assistantStartedRef.current = false;
      try {
        await streamVoiceResponse(`${endpoint}?voice=${profileRef.current}`, blob);
      } catch {
        // onError already surfaced a toast and re-armed / ended.
      }
    },
  });
  vadRef.current = vad;
  stopStreamRef.current = stopStream;

  const startConversation = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      toast({
        variant: "destructive",
        title: "Voice unsupported",
        description:
          "Your browser doesn't support microphone access. Try a recent Chrome or Edge.",
      });
      return;
    }

    activeRef.current = true;
    setActive(true);
    setStatus("listening");
    try {
      await vadRef.current?.start();
    } catch (err) {
      activeRef.current = false;
      setActive(false);
      setStatus("idle");
      const name = (err as { name?: string })?.name;
      let description = "Please allow microphone access to talk with the AI.";
      if (name === "NotAllowedError" || name === "SecurityError") {
        description =
          "Microphone access was blocked. Enable it via the padlock icon in your browser's address bar, then try again.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        description = "No microphone was found. Connect one and try again.";
      } else if (name === "NotReadableError") {
        description =
          "Your microphone is in use by another app. Close it and try again.";
      }
      toast({ variant: "destructive", title: "Microphone needed", description });
    }
  }, [toast]);

  const isUserSpeaking = active && vad.state === "speaking";
  const statusLabel =
    status === "thinking"
      ? "Thinking…"
      : status === "speaking"
        ? "Speaking…"
        : isUserSpeaking
          ? "I'm listening…"
          : active
            ? "Listening — just start talking"
            : "Tap to start a conversation";

  return (
    <div
      className={`flex h-full min-h-[440px] flex-col overflow-hidden rounded-3xl border bg-card shadow-inner ${className ?? ""}`}
    >
      {/* Voice profile selector */}
      <div className="flex flex-wrap gap-2 border-b bg-card p-4">
        {PROFILES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setProfile(p.id)}
            disabled={active}
            data-testid={`voice-profile-${p.id}`}
            className={`rounded-2xl border-2 px-4 py-2 text-left transition-all disabled:opacity-50 ${
              profile === p.id
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-border hover:border-primary/40"
            }`}
          >
            <div className="text-sm font-bold">{p.label}</div>
            <div className="text-xs text-muted-foreground">{p.desc}</div>
          </button>
        ))}
      </div>

      {/* Conversation transcript */}
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center opacity-60">
            <AudioLines className="h-14 w-14 text-muted-foreground" />
            <p className="max-w-xs text-muted-foreground">
              Start the conversation and just talk — the AI listens, replies out
              loud, and waits for your next line. Fully hands-free.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
                data-testid={`voice-message-${msg.role}`}
              >
                {msg.text}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Live status + call control */}
      <div className="flex flex-col items-center gap-4 border-t bg-card p-6">
        <div
          className={`relative flex h-20 w-20 items-center justify-center rounded-full transition-all ${
            status === "thinking"
              ? "bg-muted text-muted-foreground"
              : status === "speaking"
                ? "bg-primary/15 text-primary"
                : isUserSpeaking
                  ? "scale-105 bg-primary text-primary-foreground"
                  : active
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
          }`}
          aria-hidden
        >
          {(isUserSpeaking || status === "speaking") && (
            <span className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
          )}
          {status === "thinking" ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : status === "speaking" ? (
            <AudioLines className="h-8 w-8" />
          ) : (
            <Mic className="h-8 w-8" />
          )}
        </div>

        <p className="text-sm font-semibold text-muted-foreground">
          {statusLabel}
        </p>

        {active ? (
          <Button
            variant="destructive"
            size="lg"
            className="h-12 rounded-full px-6 font-bold"
            onClick={endConversation}
            data-testid="button-voice-end"
          >
            <PhoneOff className="mr-2 h-4 w-4" />
            End conversation
          </Button>
        ) : (
          <Button
            size="lg"
            className="h-12 rounded-full px-6 font-bold shadow-lg shadow-primary/25 transition-transform hover:-translate-y-1"
            onClick={startConversation}
            data-testid="button-voice-start"
          >
            <Phone className="mr-2 h-4 w-4" />
            Start conversation
          </Button>
        )}
      </div>
    </div>
  );
}
