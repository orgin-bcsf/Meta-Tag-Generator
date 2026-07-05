import { useRef, useState } from "react";
import {
  useVoiceRecorder,
  useVoiceStream,
} from "@workspace/integrations-openai-ai-react";
import { Mic, Square, Loader2, Crown, ArrowRight, AudioLines, Volume2 } from "lucide-react";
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

interface VoiceChatProps {
  isPremium: boolean | null;
  onUpgrade: () => void;
  basePath: string;
}

export function VoiceChat({ isPremium, onUpgrade, basePath }: VoiceChatProps) {
  const { toast } = useToast();
  const [profile, setProfile] = useState<ProfileId>("professional");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const assistantStartedRef = useRef(false);

  const { state: recState, startRecording, stopRecording } = useVoiceRecorder();

  const { streamVoiceResponse } = useVoiceStream({
    workletPath: `${basePath}/audio-playback-worklet.js`,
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
      setStatus("idle");
    },
    onError: () => {
      assistantStartedRef.current = false;
      setStatus("idle");
      toast({
        variant: "destructive",
        title: "Voice chat failed",
        description: "Something interrupted the conversation. Please try again.",
      });
    },
  });

  const isRecording = recState === "recording";
  const isBusy = status === "thinking" || status === "speaking";

  async function handleMicClick() {
    if (isPremium !== true) {
      onUpgrade();
      return;
    }

    if (isRecording) {
      setStatus("thinking");
      const blob = await stopRecording();
      if (blob.size === 0) {
        setStatus("idle");
        toast({
          variant: "destructive",
          title: "Nothing recorded",
          description: "We didn't catch any audio. Hold the button and speak a little longer.",
        });
        return;
      }
      assistantStartedRef.current = false;
      try {
        await streamVoiceResponse(
          `${basePath}/api/openai/voice-chat?voice=${profile}`,
          blob,
        );
      } catch {
        // onError already surfaced a toast and reset status.
      }
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      toast({
        variant: "destructive",
        title: "Voice unsupported",
        description: "Your browser doesn't support microphone access. Try a recent Chrome or Edge.",
      });
      return;
    }

    try {
      await startRecording();
      setStatus("listening");
    } catch (err) {
      const name = (err as { name?: string })?.name;
      let description = "Please allow microphone access to talk with the AI.";
      if (name === "NotAllowedError" || name === "SecurityError") {
        description =
          "Microphone access was blocked. Enable it via the padlock icon in your browser's address bar, then try again.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        description = "No microphone was found. Connect one and try again.";
      } else if (name === "NotReadableError") {
        description = "Your microphone is in use by another app. Close it and try again.";
      }
      toast({ variant: "destructive", title: "Microphone needed", description });
    }
  }

  if (isPremium !== true) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-16 px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl scale-150" />
          <div className="relative bg-primary/10 rounded-3xl p-6 border-2 border-primary/20">
            <AudioLines className="w-12 h-12 text-primary" />
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-extrabold tracking-tight">Talk to your AI partner</h3>
          <p className="text-muted-foreground max-w-xs mx-auto">
            Brainstorm ideas out loud and hear the AI talk back in real time. Available on Premium — just $9/month.
          </p>
        </div>
        <Button
          size="lg"
          className="h-12 font-bold shadow-lg shadow-primary/25 hover:-translate-y-1 transition-transform"
          onClick={onUpgrade}
          data-testid="button-voice-upgrade"
        >
          <Crown className="mr-2 h-4 w-4" />
          Unlock Voice Chat
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    );
  }

  const statusLabel =
    status === "listening"
      ? "Listening…"
      : status === "thinking"
        ? "Thinking…"
        : status === "speaking"
          ? "Speaking…"
          : "Tap to talk";

  return (
    <div className="flex h-full min-h-[440px] flex-col rounded-3xl bg-white border shadow-inner overflow-hidden">
      {/* Voice profile selector */}
      <div className="flex flex-wrap gap-2 border-b bg-white p-4">
        {PROFILES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setProfile(p.id)}
            disabled={isRecording || isBusy}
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
          <div className="flex h-full flex-col items-center justify-center text-center gap-3 opacity-60">
            <AudioLines className="w-14 h-14 text-muted-foreground" />
            <p className="max-w-xs text-muted-foreground">
              Tap the mic, ask for caption ideas or a fresh hook, and the AI will talk it through with you.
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

      {/* Mic control */}
      <div className="flex flex-col items-center gap-3 border-t bg-white p-6">
        <button
          type="button"
          onClick={handleMicClick}
          disabled={status === "thinking"}
          data-testid="button-voice-mic"
          aria-label={isRecording ? "Stop and send" : "Start talking"}
          className={`relative flex h-20 w-20 items-center justify-center rounded-full shadow-lg transition-all disabled:opacity-60 ${
            isRecording
              ? "bg-destructive text-white scale-105"
              : "bg-primary text-primary-foreground hover:-translate-y-1"
          }`}
        >
          {isRecording && (
            <span className="absolute inset-0 rounded-full bg-destructive/40 animate-ping" />
          )}
          {status === "thinking" ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : status === "speaking" ? (
            <Volume2 className="h-8 w-8" />
          ) : isRecording ? (
            <Square className="h-7 w-7 fill-current" />
          ) : (
            <Mic className="h-8 w-8" />
          )}
        </button>
        <p className="text-sm font-semibold text-muted-foreground">{statusLabel}</p>
      </div>
    </div>
  );
}
