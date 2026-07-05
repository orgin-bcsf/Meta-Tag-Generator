import { useState, useEffect } from "react";
import { Sparkles, Check, Zap, Crown, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const BASE_URL = import.meta.env.BASE_URL.replace(/\/$/, "");

interface PricingPageProps {
  onBack?: () => void;
}

interface StripePrice {
  id: string;
  unitAmount: number | null;
  currency: string;
  recurring: { interval?: string } | null;
}

type BillingCycle = "month" | "year";

export default function PricingPage({ onBack }: PricingPageProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [monthly, setMonthly] = useState<StripePrice | null>(null);
  const [annual, setAnnual] = useState<StripePrice | null>(null);
  const [cycle, setCycle] = useState<BillingCycle>("year");
  const [fetchingProducts, setFetchingProducts] = useState(true);

  useEffect(() => {
    async function fetchPrices() {
      try {
        const res = await fetch(`${BASE_URL}/api/stripe/products`, { credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        const product = data.data?.[0];
        const prices: StripePrice[] = product?.prices ?? [];
        setMonthly(prices.find((p) => p.recurring?.interval === "month") ?? null);
        setAnnual(prices.find((p) => p.recurring?.interval === "year") ?? null);
      } catch {
        toast({ variant: "destructive", title: "Could not load pricing. Please try again." });
      } finally {
        setFetchingProducts(false);
      }
    }
    fetchPrices();
  }, []);

  // Fall back to whichever cycle actually has a price available.
  const selected = cycle === "year" ? annual ?? monthly : monthly ?? annual;
  const activeCycle: BillingCycle = selected === annual && annual ? "year" : "month";

  async function handleCheckout() {
    if (!selected?.id) {
      toast({ variant: "destructive", title: "Pricing not loaded yet. Please wait." });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/stripe/checkout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId: selected.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.url) window.location.href = data.url;
    } catch (err: any) {
      toast({ variant: "destructive", title: "Checkout failed", description: err.message });
      setLoading(false);
    }
  }

  const features = [
    "Unlimited caption generation",
    "3 caption variants per request",
    "5 trending hashtags per request",
    "All 6 mood/vibe presets",
    "AI thumbnail generation",
    "Voice-to-caption input",
    "Full generation history",
    "Priority AI processing",
  ];

  const monthlyDollars = monthly?.unitAmount != null ? monthly.unitAmount / 100 : null;
  const annualDollars = annual?.unitAmount != null ? annual.unitAmount / 100 : null;
  const annualPerMonth = annualDollars != null ? annualDollars / 12 : null;
  const savingsPct =
    monthlyDollars != null && annualDollars != null && monthlyDollars > 0
      ? Math.round((1 - annualDollars / (monthlyDollars * 12)) * 100)
      : null;

  const isAnnual = activeCycle === "year";
  const priceLabel = isAnnual
    ? annualPerMonth != null
      ? `$${annualPerMonth.toFixed(annualPerMonth % 1 === 0 ? 0 : 2)}`
      : "—"
    : monthlyDollars != null
      ? `$${monthlyDollars % 1 === 0 ? monthlyDollars : monthlyDollars.toFixed(2)}`
      : "—";
  const ctaLabel = isAnnual
    ? annualDollars != null
      ? `Start Premium — $${annualDollars % 1 === 0 ? annualDollars : annualDollars.toFixed(2)}/year`
      : "Start Premium"
    : monthlyDollars != null
      ? `Start Premium — $${monthlyDollars % 1 === 0 ? monthlyDollars : monthlyDollars.toFixed(2)}/month`
      : "Start Premium";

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
          {onBack && (
            <Button variant="ghost" onClick={onBack} className="font-semibold text-muted-foreground">
              ← Back
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 sm:px-12 mt-16">
        <div className="text-center mb-10 space-y-4">
          <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm font-bold">
            <Crown className="w-3.5 h-3.5 mr-1.5" />
            Premium Plan
          </Badge>
          <h2 className="text-5xl font-display font-bold tracking-tight leading-[1.05]">
            Go viral.<br />
            <span className="gold-text italic">Every time.</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-sm mx-auto">
            Unlock unlimited AI-powered captions, hashtags, and thumbnails.
          </p>
        </div>

        {/* Billing cycle toggle */}
        {monthly && annual && (
          <div className="flex items-center justify-center mb-8">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-muted border">
              <button
                type="button"
                onClick={() => setCycle("month")}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-colors ${
                  !isAnnual ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setCycle("year")}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-colors flex items-center gap-2 ${
                  isAnnual ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                Annual
                {savingsPct != null && savingsPct > 0 && (
                  <span className="bg-primary/15 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
                    Save {savingsPct}%
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        <Card className="border-2 border-primary shadow-2xl shadow-primary/10 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary/40 via-primary to-primary/40" />

          <CardHeader className="pb-6 pt-8 px-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-end gap-1.5">
                  <span className="text-6xl font-extrabold tracking-tighter">{priceLabel}</span>
                  <span className="text-xl text-muted-foreground font-semibold mb-3">/month</span>
                </div>
                {isAnnual && annualDollars != null ? (
                  <p className="text-muted-foreground font-medium">
                    Billed ${annualDollars % 1 === 0 ? annualDollars : annualDollars.toFixed(2)}/year · cancel anytime
                  </p>
                ) : (
                  <p className="text-muted-foreground font-medium">Cancel anytime, no hidden fees</p>
                )}
              </div>
              <div className="bg-primary/10 rounded-2xl p-4">
                <Zap className="w-8 h-8 text-primary" />
              </div>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-8 space-y-6">
            <ul className="space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary font-bold" strokeWidth={3} />
                  </div>
                  <span className="font-medium text-base">{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              size="lg"
              className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/25 hover:-translate-y-1 transition-transform"
              onClick={handleCheckout}
              disabled={loading || fetchingProducts}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Opening checkout...
                </>
              ) : fetchingProducts ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  {ctaLabel}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Secured by Stripe. Your payment info is never stored on our servers.
            </p>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Questions? Manage your subscription anytime from your account settings.
          </p>
        </div>
      </main>
    </div>
  );
}
