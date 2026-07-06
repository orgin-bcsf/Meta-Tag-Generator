import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Sparkles, History as HistoryIcon, Loader2, ArrowRight, Crown, LogOut, Settings, Mic, Square, Image as ImageIcon, Download, Type, Coins, Building2, X, Zap, AudioLines } from "lucide-react";
import {
  useGenerateThumbnail,
  useListCaptionHistory,
  getListCaptionHistoryQueryKey
} from "@workspace/api-client-react";
import { useClerk, useUser } from "@clerk/react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CopyButton } from "@/components/copy-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAppConfig } from "@/hooks/use-app-config";
import { LaunchCountdown } from "@/components/launch-countdown";
import PricingPage from "./pricing";
import { VoiceChat } from "@/components/voice-chat";

const BASE_URL = import.meta.env.BASE_URL.replace(/\/$/, "");

type Mood = "energetic" | "professional" | "viral" | "funny" | "inspirational" | "chill";
type ThumbStyle = "bold" | "minimal" | "cinematic" | "playful" | "luxury";

interface CaptionResult {
  id: string;
  description: string;
  mood: string;
  captions: string[];
  hashtags: string[];
  createdAt: string | null;
}

const LANGUAGES: { code: string; label: string }[] = [
  { code: "auto", label: "Auto-detect" },
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "pt", label: "Portuguese" },
  { code: "it", label: "Italian" },
  { code: "ja", label: "Japanese" },
  { code: "zh", label: "Chinese" },
  { code: "ko", label: "Korean" },
  { code: "ar", label: "Arabic" },
  { code: "ru", label: "Russian" },
];

// Pick the first audio container/codec the current browser can actually
// record. Chromium produces webm/opus, Safari produces mp4/aac.
function pickAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(c)) {
      return c;
    }
  }
  return undefined;
}

function UpgradePrompt({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-16 px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl scale-150" />
        <div className="relative bg-primary/10 rounded-3xl p-6 border-2 border-primary/20">
          <Crown className="w-12 h-12 text-primary" />
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-extrabold tracking-tight">Unlock Caption Magic</h3>
        <p className="text-muted-foreground max-w-xs mx-auto">
          Generate unlimited viral captions and hashtags with a Premium plan — just $9/month.
        </p>
      </div>
      <div className="space-y-3 w-full max-w-xs">
        <Button
          size="lg"
          className="w-full h-12 font-bold shadow-lg shadow-primary/25 hover:-translate-y-1 transition-transform"
          onClick={onUpgrade}
        >
          <Crown className="mr-2 h-4 w-4" />
          Upgrade to Premium
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
        <p className="text-xs text-muted-foreground">Cancel anytime. No hidden fees.</p>
      </div>
    </div>
  );
}

interface PaywallModalProps {
  onClose: () => void;
  onSeePlans: () => void;
  onBuyCredits: () => void;
  buyingCredits: boolean;
  freeLimit: number;
  creditPack?: { credits: number; amount: number } | null;
  launchOffer?: { active: boolean; endsAt: string; percentOff: number } | null;
}

// Shown the moment a free user runs out of generations — a focused, well-timed
// paywall offering both the subscription and the one-time credit pack, rather
// than dumping the user on the full pricing page.
function PaywallModal({
  onClose,
  onSeePlans,
  onBuyCredits,
  buyingCredits,
  freeLimit,
  creditPack,
  launchOffer,
}: PaywallModalProps) {
  const creditDollars = creditPack ? creditPack.amount / 100 : null;
  const launchActive = launchOffer?.active ?? false;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-card border-2 rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
          data-testid="button-close-paywall"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2 mb-6">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
            <Crown className="w-7 h-7 text-primary" />
          </div>
          <h3 className="text-2xl font-display font-extrabold tracking-tight">You're on a roll! 🔥</h3>
          <p className="text-muted-foreground">
            You've used all {freeLimit} free generations. Keep the momentum going.
          </p>
        </div>

        {launchActive && launchOffer && (
          <div className="mb-6 rounded-2xl border-2 border-primary/30 bg-primary/5 p-4 flex flex-col items-center gap-2 text-center">
            <span className="font-bold text-primary text-sm">
              🚀 {launchOffer.percentOff}% off your first payment — ends soon
            </span>
            <LaunchCountdown endsAt={launchOffer.endsAt} />
          </div>
        )}

        <div className="space-y-3">
          <Button
            size="lg"
            className="w-full h-13 font-bold shadow-lg shadow-primary/25"
            onClick={onSeePlans}
            data-testid="button-paywall-subscribe"
          >
            <Zap className="mr-2 h-5 w-5" />
            Go unlimited — see plans
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>

          {creditPack && (
            <Button
              size="lg"
              variant="outline"
              className="w-full h-13 font-bold border-primary/30"
              onClick={onBuyCredits}
              disabled={buyingCredits}
              data-testid="button-paywall-credits"
            >
              {buyingCredits ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Opening…</>
              ) : (
                <>
                  <Coins className="mr-2 h-5 w-5" />
                  Buy {creditPack.credits} credits — ${creditDollars != null ? (creditDollars % 1 === 0 ? creditDollars : creditDollars.toFixed(2)) : "—"}
                </>
              )}
            </Button>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-5">
          Credits never expire · Cancel a subscription anytime
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { signOut } = useClerk();
  const { user } = useUser();
  const config = useAppConfig();
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState<Mood>("energetic");
  const [showPricing, setShowPricing] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [buyingCredits, setBuyingCredits] = useState(false);
  const [isPremium, setIsPremium] = useState<boolean | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [credits, setCredits] = useState<number>(0);
  const [freeRemaining, setFreeRemaining] = useState<number | null>(null);
  const [freeLimit, setFreeLimit] = useState<number>(3);
  const [captionResult, setCaptionResult] = useState<CaptionResult | null>(null);
  const [streamText, setStreamText] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [managingSubscription, setManagingSubscription] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [language, setLanguage] = useState("auto");
  const [tab, setTab] = useState<"captions" | "thumbnail" | "voice">("captions");
  const [thumbStyle, setThumbStyle] = useState<ThumbStyle>("bold");
  const [thumbFormat, setThumbFormat] = useState<"landscape" | "portrait">("landscape");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.stream.getTracks().forEach((t) => t.stop());
        recorder.stop();
      }
    };
  }, []);

  async function toggleRecording() {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      return;
    }

    if (isPremium === false) {
      setShowPricing(true);
      return;
    }

    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      toast({
        variant: "destructive",
        title: "Voice input unsupported",
        description: "Your browser doesn't support audio recording. Try a recent Chrome or Edge.",
      });
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err: any) {
      const name = err?.name;
      let description = "Please allow microphone access to use voice input.";
      if (name === "NotAllowedError" || name === "SecurityError") {
        description =
          "Microphone access was blocked. Enable it via the padlock icon in your browser's address bar, then try again.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        description = "No microphone was found. Connect one and try again.";
      } else if (name === "NotReadableError") {
        description = "Your microphone is in use by another app. Close it and try again.";
      }
      toast({ variant: "destructive", title: "Microphone access needed", description });
      return;
    }

    try {
      const mimeType = pickAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onerror = () => {
        stream.getTracks().forEach((t) => t.stop());
        setIsRecording(false);
        toast({
          variant: "destructive",
          title: "Recording error",
          description: "Something interrupted the recording. Please try again.",
        });
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setIsRecording(false);

        const blobType = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: blobType });
        if (blob.size === 0) {
          toast({
            variant: "destructive",
            title: "Nothing recorded",
            description: "We didn't capture any audio. Check your mic and hold Speak a little longer.",
          });
          return;
        }

        setIsTranscribing(true);
        try {
          const params = language !== "auto" ? `?language=${encodeURIComponent(language)}` : "";
          const res = await fetch(`${BASE_URL}/api/captions/transcribe${params}`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": blobType },
            body: blob,
          });
          const data = await res.json();
          if (!res.ok) {
            if (data.error === "premium_required") {
              setShowPricing(true);
              return;
            }
            throw new Error(data.error || "Transcription failed");
          }
          const text = (data.text ?? "").trim();
          if (text) {
            setDescription((prev) => (prev ? `${prev.trim()} ${text}` : text));
            toast({ title: "Transcribed!", description: "Your words were added to the description." });
          } else {
            toast({ variant: "destructive", title: "Nothing captured", description: "We couldn't hear anything. Try again." });
          }
        } catch (err: any) {
          toast({ variant: "destructive", title: "Voice input failed", description: err.message });
        } finally {
          setIsTranscribing(false);
        }
      };

      // Flush audio in 1s chunks so data is reliably captured across browsers,
      // rather than depending on a single flush at stop().
      recorder.start(1000);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      toast({
        variant: "destructive",
        title: "Recording failed",
        description: "We couldn't start recording. Please try a recent Chrome, Edge, or Safari.",
      });
    }
  }

  async function refreshStatus() {
    try {
      const res = await fetch(`${BASE_URL}/api/stripe/subscription-status`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setIsPremium(data.isPremium === true);
        setPlan(data.plan ?? null);
        setCredits(typeof data.credits === "number" ? data.credits : 0);
        setFreeRemaining(data.isPremium ? null : data.freeGenerationsRemaining ?? 0);
        if (typeof data.freeGenerationsLimit === "number") setFreeLimit(data.freeGenerationsLimit);
      }
    } catch {
      setIsPremium(false);
    }
  }

  // Check premium status on mount and after checkout redirects
  useEffect(() => {
    refreshStatus();

    // Handle checkout success redirect
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      toast({ title: "Welcome to Premium! 🎉", description: "Your subscription is now active." });
      window.history.replaceState({}, "", window.location.pathname);
      // Re-check premium status after a short delay (webhook might not have fired yet)
      setTimeout(refreshStatus, 2000);
    } else if (params.get("checkout") === "cancelled") {
      window.history.replaceState({}, "", window.location.pathname);
    } else if (params.get("credits") === "success") {
      toast({ title: "Credits added! 🎉", description: "Your caption credits are ready to use." });
      window.history.replaceState({}, "", window.location.pathname);
      setTimeout(refreshStatus, 2000);
    } else if (params.get("credits") === "cancelled") {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  async function handleBuyCredits() {
    setBuyingCredits(true);
    try {
      const res = await fetch(`${BASE_URL}/api/stripe/credits/checkout`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.url) window.location.href = data.url;
    } catch (err: any) {
      toast({ variant: "destructive", title: "Checkout failed", description: err.message });
      setBuyingCredits(false);
    }
  }

  const generateThumbnail = useGenerateThumbnail({
    mutation: {
      onSuccess: () => {
        toast({ title: "Thumbnail Ready!", description: "Your thumbnail has been generated." });
      },
      onError: (error: any) => {
        if (error?.response?.data?.error === "premium_required" || error?.status === 403) {
          setShowPricing(true);
          return;
        }
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: "Something went wrong. Please try again.",
        });
      },
    },
  });

  const { data: history, isLoading: isHistoryLoading } = useListCaptionHistory();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || isPending) return;

    if (!canGenerate) {
      setShowPaywall(true);
      return;
    }

    setIsPending(true);
    setCaptionResult(null);
    setStreamText("");

    try {
      const res = await fetch(`${BASE_URL}/api/captions/generate/stream`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, mood }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        if (data.error === "premium_required" || data.error === "free_limit_reached" || res.status === 403) {
          await refreshStatus();
          setShowPaywall(true);
          return;
        }
        throw new Error(data.error || "Generation failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;

      while (!finished) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let nl: number;
        while ((nl = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, nl).trim();
          buffer = buffer.slice(nl + 1);
          if (!line) continue;

          let msg: any;
          try {
            msg = JSON.parse(line);
          } catch {
            continue;
          }

          if (msg.type === "delta") {
            setStreamText((prev) => prev + msg.text);
          } else if (msg.type === "done") {
            setCaptionResult(msg.result as CaptionResult);
            finished = true;
            toast({ title: "Captions Generated!", description: "Your captions and hashtags are ready." });
            queryClient.invalidateQueries({ queryKey: getListCaptionHistoryQueryKey() });
            refreshStatus();
          } else if (msg.type === "error") {
            throw new Error(msg.error || "Generation failed");
          }
        }
      }

      if (!finished) {
        throw new Error("The connection ended before your captions were ready");
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsPending(false);
    }
  };

  const handleGenerateThumbnail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    if (isPremium === false) {
      setShowPricing(true);
      return;
    }

    generateThumbnail.mutate({ data: { description, style: thumbStyle, format: thumbFormat } });
  };

  function downloadThumbnail() {
    const url = generateThumbnail.data?.imageDataUrl;
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `thumbnail-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleManageSubscription() {
    setManagingSubscription(true);
    try {
      const res = await fetch(`${BASE_URL}/api/stripe/portal`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.url) window.location.href = data.url;
    } catch (err: any) {
      toast({ variant: "destructive", title: "Could not open billing portal", description: err.message });
    } finally {
      setManagingSubscription(false);
    }
  }

  if (showPricing) {
    return <PricingPage onBack={() => setShowPricing(false)} />;
  }

  const isThumbPending = generateThumbnail.isPending;
  const thumbResult = generateThumbnail.data;
  const canGenerate = isPremium === true || (freeRemaining ?? 0) > 0 || credits > 0;

  return (
    <div className="min-h-[100dvh] bg-background text-foreground pb-20">
      <header className="border-b bg-card py-6 px-6 sm:px-12 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-md rotate-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold tracking-tight">CapGen</h1>
              <p className="text-xs text-muted-foreground font-medium tracking-[0.2em] uppercase">Caption Atelier</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isPremium && (
              <Badge className="bg-primary/10 text-primary border-primary/20 font-bold px-3 py-1">
                {plan === "agency" ? (
                  <><Building2 className="w-3 h-3 mr-1.5" />Agency</>
                ) : (
                  <><Crown className="w-3 h-3 mr-1.5" />Premium</>
                )}
              </Badge>
            )}
            {!isPremium && isPremium !== null && credits > 0 && (
              <Badge
                variant="secondary"
                className="font-bold px-3 py-1"
                data-testid="badge-credits"
              >
                <Coins className="w-3 h-3 mr-1.5" />
                {credits} credit{credits === 1 ? "" : "s"}
              </Badge>
            )}
            {!isPremium && isPremium !== null && (
              <Button
                variant="outline"
                size="sm"
                className="font-bold border-primary/30 text-primary hover:bg-primary/5"
                onClick={() => setShowPricing(true)}
              >
                <Crown className="w-3.5 h-3.5 mr-1.5" />
                Upgrade
              </Button>
            )}
            {isPremium && (
              <Button
                variant="ghost"
                size="sm"
                className="font-semibold text-muted-foreground"
                onClick={handleManageSubscription}
                disabled={managingSubscription}
              >
                {managingSubscription ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Settings className="w-4 h-4" />
                )}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="font-semibold text-muted-foreground"
              onClick={() => signOut()}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 sm:px-12 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <section className="lg:col-span-4 space-y-8">
          <div className="inline-flex rounded-full border bg-card p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setTab("captions")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${tab === "captions" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="tab-captions"
            >
              <Type className="w-4 h-4" />
              Captions
            </button>
            <button
              type="button"
              onClick={() => setTab("thumbnail")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${tab === "thumbnail" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="tab-thumbnail"
            >
              <ImageIcon className="w-4 h-4" />
              Thumbnail
            </button>
            <button
              type="button"
              onClick={() => setTab("voice")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${tab === "voice" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="tab-voice"
            >
              <AudioLines className="w-4 h-4" />
              Voice
            </button>
          </div>

          <div>
            {tab === "captions" ? (
              <>
                <h2 className="text-5xl font-display font-bold tracking-tight mb-4 leading-[1.05]">Craft captions<br /><span className="gold-text italic">worth watching.</span></h2>
                <p className="text-lg text-muted-foreground">Drop your video idea and let AI craft the perfect hook.</p>
              </>
            ) : tab === "thumbnail" ? (
              <>
                <h2 className="text-5xl font-display font-bold tracking-tight mb-4 leading-[1.05]">Design thumbnails<br /><span className="gold-text italic">worth clicking.</span></h2>
                <p className="text-lg text-muted-foreground">Describe your video and let AI paint a scroll-stopping thumbnail.</p>
              </>
            ) : (
              <>
                <h2 className="text-5xl font-display font-bold tracking-tight mb-4 leading-[1.05]">Talk it out<br /><span className="gold-text italic">out loud.</span></h2>
                <p className="text-lg text-muted-foreground">Brainstorm captions and hooks in a real voice conversation with AI.</p>
              </>
            )}
          </div>

          {tab === "captions" && (
          <form onSubmit={handleGenerate} className="space-y-6 bg-card p-6 rounded-3xl border shadow-lg relative overflow-hidden">
            <div className="space-y-3 relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="description" className="text-base font-semibold">Video Description</Label>
                <div className="flex items-center gap-2 shrink-0">
                <Select value={language} onValueChange={setLanguage} disabled={isRecording || isTranscribing}>
                  <SelectTrigger
                    className="h-8 w-[132px] text-xs"
                    data-testid="select-language"
                    aria-label="Voice language"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l.code} value={l.code} className="text-sm">
                        {l.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  onClick={toggleRecording}
                  disabled={isTranscribing}
                  data-testid="button-voice"
                  aria-label={isRecording ? "Stop recording" : "Record voice"}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 ${
                    isRecording
                      ? "bg-destructive/15 text-destructive border border-destructive/40 animate-pulse"
                      : "bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                  }`}
                >
                  {isTranscribing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Transcribing
                    </>
                  ) : isRecording ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      Speak
                    </>
                  )}
                </button>
                </div>
              </div>
              <Textarea
                id="description"
                placeholder="What happens in your video? Type it out or tap Speak to dictate."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px] resize-none text-base border-2 focus-visible:ring-primary"
                data-testid="input-description"
              />
            </div>

            <div className="space-y-3 relative z-10">
              <Label htmlFor="mood" className="text-base font-semibold">Vibe</Label>
              <Select value={mood} onValueChange={(v) => setMood(v as Mood)}>
                <SelectTrigger className="border-2 shadow-inner" data-testid="select-mood">
                  <SelectValue placeholder="Select a mood" />
                </SelectTrigger>
                <SelectContent>
                  {(["energetic", "professional", "viral", "funny", "inspirational", "chill"] as Mood[]).map((m) => (
                    <SelectItem key={m} value={m} className="capitalize font-medium">
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-lg font-bold shadow-md hover:-translate-y-1 transition-transform"
              disabled={isPending || !description.trim()}
              data-testid="button-generate"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : !canGenerate ? (
                <>
                  <Crown className="mr-2 h-5 w-5" />
                  Upgrade to Generate
                </>
              ) : (
                <>
                  Generate Magic
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>

            {!isPremium && isPremium !== null && (
              <p className="text-center text-sm font-medium text-muted-foreground relative z-10">
                {(freeRemaining ?? 0) > 0 ? (
                  <>
                    <span className="text-primary font-bold">{freeRemaining}</span> of {freeLimit} free
                    generation{freeRemaining === 1 ? "" : "s"} left
                    {credits > 0 && <> · {credits} credit{credits === 1 ? "" : "s"}</>}
                  </>
                ) : credits > 0 ? (
                  <>
                    <span className="text-primary font-bold">{credits}</span> credit{credits === 1 ? "" : "s"} left
                  </>
                ) : (
                  <>You've used all {freeLimit} free generations — upgrade for unlimited</>
                )}
              </p>
            )}

            {/* Decorative background element */}
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          </form>
          )}

          {tab === "thumbnail" && (
          <form onSubmit={handleGenerateThumbnail} className="space-y-6 bg-card p-6 rounded-3xl border shadow-lg relative overflow-hidden">
            <div className="space-y-3 relative z-10">
              <Label htmlFor="thumb-description" className="text-base font-semibold">Thumbnail Description</Label>
              <Textarea
                id="thumb-description"
                placeholder="Describe what should appear in your thumbnail — subject, scene, colors, mood."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px] resize-none text-base border-2 focus-visible:ring-primary"
                data-testid="input-thumb-description"
              />
            </div>

            <div className="space-y-3 relative z-10">
              <Label className="text-base font-semibold">Style</Label>
              <Select value={thumbStyle} onValueChange={(v) => setThumbStyle(v as ThumbStyle)}>
                <SelectTrigger className="border-2 shadow-inner" data-testid="select-thumb-style">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["bold", "minimal", "cinematic", "playful", "luxury"] as ThumbStyle[]).map((s) => (
                    <SelectItem key={s} value={s} className="capitalize font-medium">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 relative z-10">
              <Label className="text-base font-semibold">Format</Label>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { v: "landscape", label: "Landscape", sub: "16:9 · YouTube" },
                  { v: "portrait", label: "Portrait", sub: "9:16 · Reels/Shorts" },
                ] as const).map((f) => (
                  <button
                    key={f.v}
                    type="button"
                    onClick={() => setThumbFormat(f.v)}
                    data-testid={`format-${f.v}`}
                    className={`rounded-2xl border-2 p-4 text-left transition-all ${thumbFormat === f.v ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/40"}`}
                  >
                    <div className="font-bold">{f.label}</div>
                    <div className="text-xs text-muted-foreground">{f.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-lg font-bold shadow-md hover:-translate-y-1 transition-transform"
              disabled={isThumbPending || !description.trim()}
              data-testid="button-generate-thumbnail"
            >
              {isThumbPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : isPremium === false ? (
                <>
                  <Crown className="mr-2 h-5 w-5" />
                  Upgrade to Generate
                </>
              ) : (
                <>
                  Generate Thumbnail
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>

            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          </form>
          )}
        </section>

        <section className="lg:col-span-8">
          {tab === "voice" ? (
            <VoiceChat
              isPremium={isPremium}
              onUpgrade={() => setShowPricing(true)}
              basePath={BASE_URL}
            />
          ) : (
          <div className="bg-muted/30 rounded-3xl p-6 sm:p-10 min-h-[500px] border shadow-inner">
            {tab === "captions" && (<>
            {isPending && !streamText && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-8">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-48" />
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                  ))}
                </div>
                <div className="flex gap-2 pt-6">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Skeleton key={i} className="h-8 w-20 rounded-full" />
                  ))}
                </div>
              </div>
            )}

            {isPending && streamText && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  <h3 className="text-xl font-display font-bold tracking-tight">Writing your captions…</h3>
                </div>
                <pre className="whitespace-pre-wrap break-words font-sans text-base leading-relaxed text-muted-foreground bg-card border-2 rounded-2xl p-5">
                  {streamText}
                  <span className="inline-block w-2 h-5 -mb-0.5 bg-primary/70 animate-pulse ml-0.5 align-middle" />
                </pre>
              </div>
            )}

            {!isPending && !captionResult && !canGenerate && (
              <UpgradePrompt onUpgrade={() => setShowPaywall(true)} />
            )}

            {!isPending && !captionResult && canGenerate && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50 py-20">
                <Sparkles className="w-16 h-16 text-muted-foreground" />
                <h3 className="text-2xl font-display font-bold">Awaiting your idea</h3>
                <p className="max-w-xs text-muted-foreground">Fill out the form and hit generate to see the magic happen.</p>
              </div>
            )}

            {!isPending && captionResult && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-display font-bold tracking-tight">Your Results</h3>
                  <Badge variant="secondary" className="px-3 py-1 text-sm font-semibold capitalize bg-primary/10 text-primary border-primary/20">
                    {captionResult.mood} Vibe
                  </Badge>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-muted-foreground uppercase tracking-wider text-sm">Captions</h4>
                  {captionResult.captions.map((caption, idx) => (
                    <Card key={idx} className="overflow-hidden border-2 shadow-sm hover:shadow-md transition-shadow group animate-in fade-in slide-in-from-right-8" style={{ animationDelay: `${idx * 150}ms`, animationFillMode: 'both' }}>
                      <CardContent className="p-0 flex">
                        <div className="w-12 bg-primary/5 flex items-center justify-center border-r font-bold text-primary/50 group-hover:bg-primary/10 transition-colors">
                          0{idx + 1}
                        </div>
                        <div className="p-5 flex-1 text-lg font-medium leading-relaxed">
                          {caption}
                        </div>
                        <div className="p-4 flex items-center justify-center border-l bg-muted/20">
                          <CopyButton value={caption} />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="space-y-4 pt-4">
                  <h4 className="font-semibold text-muted-foreground uppercase tracking-wider text-sm">Trending Hashtags</h4>
                  <div className="flex flex-wrap gap-3">
                    {captionResult.hashtags.map((tag, idx) => (
                      <div
                        key={idx}
                        className="group flex items-center bg-card border-2 rounded-full pl-4 pr-1 py-1 shadow-sm hover:border-primary transition-colors animate-in fade-in zoom-in"
                        style={{ animationDelay: `${(idx * 100) + 400}ms`, animationFillMode: 'both' }}
                      >
                        <span className="font-bold text-primary mr-2">#</span>
                        <span className="font-medium mr-3">{tag.replace(/^#/, '')}</span>
                        <CopyButton value={tag} size="sm" className="h-8 w-8 rounded-full" />
                      </div>
                    ))}
                  </div>
                  <div className="pt-2">
                    <Button variant="outline" className="text-sm font-bold shadow-sm" onClick={() => {
                      navigator.clipboard.writeText(captionResult.hashtags.join(' '));
                      toast({ title: "Copied all hashtags!" });
                    }}>
                      Copy All Hashtags
                    </Button>
                  </div>
                </div>
              </div>
            )}
            </>)}

            {tab === "thumbnail" && (<>
              {isThumbPending && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-20">
                  <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl scale-150 animate-pulse" />
                    <div className="relative bg-primary/10 rounded-3xl p-6 border-2 border-primary/20">
                      <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-display font-bold">Painting your thumbnail…</h3>
                    <p className="text-muted-foreground">This can take up to 20 seconds.</p>
                  </div>
                </div>
              )}

              {!isThumbPending && !thumbResult && isPremium === false && (
                <UpgradePrompt onUpgrade={() => setShowPricing(true)} />
              )}

              {!isThumbPending && !thumbResult && isPremium !== false && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50 py-20">
                  <ImageIcon className="w-16 h-16 text-muted-foreground" />
                  <h3 className="text-2xl font-display font-bold">Your thumbnail awaits</h3>
                  <p className="max-w-xs text-muted-foreground">Describe your video, pick a style, and generate a scroll-stopping thumbnail.</p>
                </div>
              )}

              {!isThumbPending && thumbResult && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-display font-bold tracking-tight">Your Thumbnail</h3>
                    <Badge variant="secondary" className="px-3 py-1 text-sm font-semibold capitalize bg-primary/10 text-primary border-primary/20">
                      {thumbResult.format}
                    </Badge>
                  </div>
                  <div className={`mx-auto overflow-hidden rounded-2xl border-2 shadow-lg ${thumbResult.format === "portrait" ? "max-w-xs" : "max-w-2xl"}`}>
                    <img src={thumbResult.imageDataUrl} alt="Generated thumbnail" className="block w-full h-auto" data-testid="img-thumbnail" />
                  </div>
                  <div className="flex justify-center">
                    <Button onClick={downloadThumbnail} className="h-12 px-6 font-bold shadow-md" data-testid="button-download-thumbnail">
                      <Download className="mr-2 h-5 w-5" />
                      Download Thumbnail
                    </Button>
                  </div>
                </div>
              )}
            </>)}
          </div>
          )}
        </section>
      </main>

      <section className="max-w-6xl mx-auto px-6 sm:px-12 mt-24">
        <div className="flex items-center gap-3 mb-8">
          <HistoryIcon className="w-6 h-6 text-muted-foreground" />
          <h2 className="text-2xl font-display font-bold tracking-tight">Recent Magic</h2>
        </div>

        {isHistoryLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
          </div>
        ) : history && history.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {history.map((item) => (
              <Card key={item.id} className="flex flex-col hover:shadow-lg transition-shadow border shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start gap-4">
                    <CardTitle className="text-base font-bold line-clamp-2 leading-snug">{item.description}</CardTitle>
                    <Badge variant="outline" className="capitalize shrink-0">{item.mood}</Badge>
                  </div>
                  <CardDescription className="text-xs font-medium">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="bg-muted p-4 rounded-xl text-sm font-medium line-clamp-3 text-muted-foreground">
                    {item.captions[0]}
                  </div>
                </CardContent>
                <CardFooter className="pt-0 border-t mt-4 pt-4 flex justify-between">
                  <span className="text-xs font-bold text-muted-foreground">{item.hashtags.length} hashtags</span>
                  <Button variant="ghost" size="sm" className="font-bold text-primary hover:bg-primary/10" onClick={() => {
                    setDescription(item.description);
                    setMood(item.mood as Mood);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}>
                    Reuse Idea
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-card border-2 border-dashed rounded-3xl p-12 text-center text-muted-foreground">
            <p className="font-medium text-lg">No history yet.</p>
            <p className="text-sm mt-1">Your generated ideas will appear here.</p>
          </div>
        )}
      </section>

      {showPaywall && (
        <PaywallModal
          onClose={() => setShowPaywall(false)}
          onSeePlans={() => {
            setShowPaywall(false);
            setShowPricing(true);
          }}
          onBuyCredits={handleBuyCredits}
          buyingCredits={buyingCredits}
          freeLimit={freeLimit}
          creditPack={config?.creditPack}
          launchOffer={config?.launchOffer}
        />
      )}
    </div>
  );
}
