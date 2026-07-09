import { useState } from "react";
import { Sparkles, ArrowRight, Loader2, Check, Zap, Crown, Lock, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CopyButton } from "@/components/copy-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { VoiceDemo } from "@/components/voice-demo";
import { useToast } from "@/hooks/use-toast";
import { useAppConfig } from "@/hooks/use-app-config";
import { LaunchCountdown } from "@/components/launch-countdown";

const BASE_URL = import.meta.env.BASE_URL.replace(/\/$/, "");
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

type Mood = "energetic" | "professional" | "viral" | "funny" | "inspirational" | "chill";
const MOODS: Mood[] = ["energetic", "professional", "viral", "funny", "inspirational", "chill"];

interface TryResult {
  captions: string[];
  hashtags: string[];
}

function goTo(path: string) {
  window.location.href = `${basePath}${path}`;
}

export default function LandingPage() {
  const { toast } = useToast();
  const config = useAppConfig();
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState<Mood>("viral");
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<TryResult | null>(null);
  const [usedFreeTry, setUsedFreeTry] = useState(false);
  const [showTour, setShowTour] = useState(false);

  const launchActive = config?.launchOffer.active ?? false;
  const percentOff = config?.launchOffer.percentOff ?? 40;

  async function handleTry(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim() || isPending) return;

    setIsPending(true);
    setResult(null);
    try {
      const res = await fetch(`${BASE_URL}/api/captions/generate/public`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, mood }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.error === "signup_required") {
          setUsedFreeTry(true);
          toast({
            title: "That was your free preview!",
            description: "Create a free account to keep generating.",
          });
          return;
        }
        if (data.error === "rate_limit_exceeded") {
          throw new Error("Too many tries right now. Please wait a bit and try again.");
        }
        throw new Error(data.error || "Generation failed");
      }
      setResult({ captions: data.captions, hashtags: data.hashtags });
      setUsedFreeTry(true);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't generate", description: err.message });
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="border-b bg-card/80 backdrop-blur py-5 px-6 sm:px-12 sticky top-0 z-20 shadow-sm">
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
            <Button variant="ghost" className="font-semibold" onClick={() => goTo("/sign-in")}>
              Sign in
            </Button>
            <Button className="font-bold" onClick={() => goTo("/sign-up")}>
              Get started free
            </Button>
          </div>
        </div>
      </header>

      {launchActive && config && (
        <div className="bg-primary/10 border-b border-primary/20">
          <div className="max-w-6xl mx-auto px-6 sm:px-12 py-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
            <span className="font-bold text-primary text-sm sm:text-base">
              🚀 Launch offer — {percentOff}% off your first payment
            </span>
            <LaunchCountdown endsAt={config.launchOffer.endsAt} />
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-6 sm:px-12 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        <section className="space-y-8">
          <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm font-bold">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            No signup to try
          </Badge>
          <h2 className="text-5xl sm:text-6xl font-display font-bold tracking-tight leading-[1.03]">
            Captions that<br />
            <span className="gold-text italic">stop the scroll.</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-md">
            Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. Try it right now — free, no account needed.
          </p>
          <ul className="space-y-3">
            {[
              "3 caption variants + 5 trending hashtags",
              "6 mood presets for any vibe",
              "AI thumbnails & voice-to-caption on Premium",
            ].map((f) => (
              <li key={f} className="flex items-center gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary" strokeWidth={3} />
                </div>
                <span className="font-medium">{f}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:sticky lg:top-28">
          <Card className="border-2 shadow-2xl shadow-primary/10 overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary/40 via-primary to-primary/40" />
            <CardContent className="p-6 sm:p-8 space-y-6">
              {!result ? (
                <form onSubmit={handleTry} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="try-description" className="text-base font-semibold">
                      What's your video about?
                    </Label>
                    <Textarea
                      id="try-description"
                      placeholder="e.g. A 30-second recipe for spicy garlic noodles"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="min-h-[110px] resize-none text-base border-2 focus-visible:ring-primary"
                      disabled={usedFreeTry}
                      data-testid="input-try-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-base font-semibold">Vibe</Label>
                    <Select value={mood} onValueChange={(v) => setMood(v as Mood)} disabled={usedFreeTry}>
                      <SelectTrigger className="border-2" data-testid="select-try-mood">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MOODS.map((m) => (
                          <SelectItem key={m} value={m} className="capitalize font-medium">
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {usedFreeTry ? (
                    <Button type="button" size="lg" className="w-full h-14 text-lg font-bold" onClick={() => goTo("/sign-up")}>
                      <Crown className="mr-2 h-5 w-5" />
                      Sign up to keep generating
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/25 hover:-translate-y-1 transition-transform"
                      disabled={isPending || !description.trim()}
                      data-testid="button-try-generate"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Generating…
                        </>
                      ) : (
                        <>
                          Generate free caption
                          <ArrowRight className="ml-2 h-5 w-5" />
                        </>
                      )}
                    </Button>
                  )}
                  <p className="text-center text-xs text-muted-foreground">
                    One free preview — no account, no card.
                  </p>
                </form>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-muted-foreground uppercase tracking-wider text-sm">Your captions</h3>
                    {result.captions.map((caption, idx) => (
                      <div key={idx} className="flex items-start gap-3 bg-muted/40 border rounded-2xl p-4">
                        <span className="font-bold text-primary/60">0{idx + 1}</span>
                        <p className="flex-1 font-medium leading-relaxed">{caption}</p>
                        <CopyButton value={caption} size="sm" className="h-8 w-8 rounded-full" />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-muted-foreground uppercase tracking-wider text-sm">Hashtags</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.hashtags.map((tag, idx) => (
                        <span key={idx} className="bg-card border rounded-full px-3 py-1 text-sm font-medium">
                          {tag.startsWith("#") ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 text-center space-y-3">
                    <div className="flex items-center justify-center gap-2 text-primary font-bold">
                      <Lock className="w-4 h-4" />
                      That's your free preview
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Create a free account to save your captions, generate more, and unlock thumbnails & voice input.
                    </p>
                    <Button size="lg" className="w-full h-12 font-bold" onClick={() => goTo("/sign-up")} data-testid="button-signup-wall">
                      <Crown className="mr-2 h-4 w-4" />
                      Create free account
                    </Button>
                    <button
                      type="button"
                      className="text-sm font-semibold text-muted-foreground hover:text-foreground"
                      onClick={() => goTo("/sign-in")}
                    >
                      Already have an account? Sign in
                    </button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </main>

      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-4xl px-6 py-16 sm:px-12 lg:py-24">
          <div className="mb-10 text-center space-y-4">
            <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm font-bold">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              See how it works
            </Badge>
            <h2 className="text-4xl sm:text-5xl font-display font-bold tracking-tight">
              A quick tour of CapGen
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Watch how you go from a video idea to scroll-stopping captions and hashtags in seconds — before you sign up.
            </p>
          </div>
          <div className="aspect-video overflow-hidden rounded-3xl border-2 bg-black shadow-2xl shadow-primary/10">
            {showTour ? (
              <iframe
                src={`${basePath}/capgen-tutorial/`}
                title="How to use CapGen"
                className="h-full w-full border-0"
                allow="autoplay; encrypted-media; fullscreen"
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowTour(true)}
                className="group relative flex h-full w-full flex-col items-center justify-center gap-6 overflow-hidden"
                aria-label="Play the CapGen tour video"
                data-testid="button-play-tour"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/25 via-background to-background" />
                <div className="relative z-10 flex items-center gap-3 opacity-90">
                  <div className="rounded-2xl bg-primary p-2.5 text-primary-foreground shadow-lg rotate-3">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <span className="font-display text-3xl font-bold tracking-tight text-foreground">CapGen</span>
                </div>
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/40 transition-transform duration-300 group-hover:scale-110">
                  <Play className="h-9 w-9 translate-x-0.5 fill-current" />
                </div>
                <p className="relative z-10 text-sm font-medium text-muted-foreground">Watch the 60-second tour</p>
              </button>
            )}
          </div>
          <div className="mt-8 text-center">
            <Button size="lg" className="h-14 px-8 text-lg font-bold shadow-lg shadow-primary/25 hover:-translate-y-1 transition-transform" onClick={() => goTo("/sign-up")}>
              <Crown className="mr-2 h-5 w-5" />
              Get started free
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t bg-card">
        <div className="mx-auto max-w-3xl px-6 py-16 sm:px-12 lg:py-24">
          <div className="mb-8 text-center">
            <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm font-bold">
              <Zap className="mr-1.5 h-3.5 w-3.5" />
              New — talk, don't type
            </Badge>
          </div>
          <VoiceDemo basePath={basePath} onSignUp={() => goTo("/sign-up")} />
        </div>
      </section>
    </div>
  );
}
