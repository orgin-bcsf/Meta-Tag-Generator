import { useState, useEffect } from "react";
import { Sparkles, Check, Zap, Crown, ArrowRight, Loader2, Building2, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { useAppConfig } from "@/hooks/use-app-config";
import { LaunchCountdown } from "@/components/launch-countdown";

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

interface StripeProduct {
  id: string;
  name: string;
  description: string | null;
  prices: StripePrice[];
}

type BillingCycle = "month" | "year";

function fmt(dollars: number): string {
  return dollars % 1 === 0 ? String(dollars) : dollars.toFixed(2);
}

export default function PricingPage({ onBack }: PricingPageProps) {
  const { toast } = useToast();
  const config = useAppConfig();
  const [loadingPriceId, setLoadingPriceId] = useState<string | null>(null);
  const [buyingCredits, setBuyingCredits] = useState(false);
  const [monthly, setMonthly] = useState<StripePrice | null>(null);
  const [annual, setAnnual] = useState<StripePrice | null>(null);
  const [agency, setAgency] = useState<StripePrice | null>(null);
  const [cycle, setCycle] = useState<BillingCycle>("year");
  const [fetchingProducts, setFetchingProducts] = useState(true);

  useEffect(() => {
    async function fetchPrices() {
      try {
        const res = await fetch(`${BASE_URL}/api/stripe/products`, { credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        const products: StripeProduct[] = data.data ?? [];
        const agencyProduct = products.find((p) => /agency/i.test(p.name));
        const premiumProduct = products.find((p) => p !== agencyProduct) ?? products[0];

        const premiumPrices = premiumProduct?.prices ?? [];
        setMonthly(premiumPrices.find((p) => p.recurring?.interval === "month") ?? null);
        setAnnual(premiumPrices.find((p) => p.recurring?.interval === "year") ?? null);
        setAgency(agencyProduct?.prices.find((p) => p.recurring?.interval === "month") ?? null);
      } catch {
        toast({ variant: "destructive", title: "Could not load pricing. Please try again." });
      } finally {
        setFetchingProducts(false);
      }
    }
    fetchPrices();
  }, []);

  const launchActive = config?.launchOffer.active ?? false;
  const percentOff = config?.launchOffer.percentOff ?? 40;
  const creditPack = config?.creditPack;

  const selectedPremium = cycle === "year" ? annual ?? monthly : monthly ?? annual;
  const isAnnual = selectedPremium === annual && annual != null;

  async function handleCheckout(priceId?: string) {
    if (!priceId) {
      toast({ variant: "destructive", title: "Pricing not loaded yet. Please wait." });
      return;
    }
    setLoadingPriceId(priceId);
    try {
      const res = await fetch(`${BASE_URL}/api/stripe/checkout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === "already_subscribed") {
          toast({
            title: "You already have an active plan",
            description: "Manage or change your plan from your dashboard billing settings.",
          });
          setLoadingPriceId(null);
          return;
        }
        throw new Error(data.error || "Checkout failed");
      }
      if (data.url) window.location.href = data.url;
    } catch (err: any) {
      toast({ variant: "destructive", title: "Checkout failed", description: err.message });
      setLoadingPriceId(null);
    }
  }

  async function buyCredits() {
    setBuyingCredits(true);
    try {
      const res = await fetch(`${BASE_URL}/api/stripe/credits/checkout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.url) window.location.href = data.url;
    } catch (err: any) {
      toast({ variant: "destructive", title: "Checkout failed", description: err.message });
      setBuyingCredits(false);
    }
  }

  const premiumFeatures = [
    "Unlimited caption generation",
    "3 caption variants + 5 hashtags per request",
    "All 6 mood/vibe presets",
    "AI thumbnail generation",
    "Voice-to-caption input",
    "Full generation history",
  ];

  const agencyFeatures = [
    "Everything in Premium",
    "Priority AI processing",
    "Highest rate limits for bulk work",
    "Built for agencies & creators at scale",
  ];

  const monthlyDollars = monthly?.unitAmount != null ? monthly.unitAmount / 100 : null;
  const annualDollars = annual?.unitAmount != null ? annual.unitAmount / 100 : null;
  const agencyDollars = agency?.unitAmount != null ? agency.unitAmount / 100 : null;
  const annualPerMonth = annualDollars != null ? annualDollars / 12 : null;
  const savingsPct =
    monthlyDollars != null && annualDollars != null && monthlyDollars > 0
      ? Math.round((1 - annualDollars / (monthlyDollars * 12)) * 100)
      : null;

  const premiumBilled = isAnnual ? annualDollars : monthlyDollars;
  const premiumPerMonthLabel = isAnnual
    ? annualPerMonth != null
      ? `$${fmt(annualPerMonth)}`
      : "—"
    : monthlyDollars != null
      ? `$${fmt(monthlyDollars)}`
      : "—";
  const premiumDiscounted =
    launchActive && premiumBilled != null ? premiumBilled * (1 - percentOff / 100) : null;
  const agencyDiscounted =
    launchActive && agencyDollars != null ? agencyDollars * (1 - percentOff / 100) : null;

  const creditDollars = creditPack ? creditPack.amount / 100 : null;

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
            {onBack && (
              <Button variant="ghost" onClick={onBack} className="font-semibold text-muted-foreground">
                ← Back
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 sm:px-12 mt-14">
        <div className="text-center mb-8 space-y-4">
          <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm font-bold">
            <Crown className="w-3.5 h-3.5 mr-1.5" />
            Pricing
          </Badge>
          <h2 className="text-5xl font-display font-bold tracking-tight leading-[1.05]">
            Go viral.<br />
            <span className="gold-text italic">Every time.</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-md mx-auto">
            Unlock unlimited AI-powered captions, hashtags, and thumbnails.
          </p>
          <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm font-bold">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            Every plan starts with a 15-day free trial
          </Badge>
        </div>

        {launchActive && config && (
          <div className="mb-10 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
            <span className="font-bold text-primary">🚀 Launch offer — {percentOff}% off your first payment</span>
            <LaunchCountdown endsAt={config.launchOffer.endsAt} />
          </div>
        )}

        {/* Billing cycle toggle (Premium) */}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Premium */}
          <Card className="border-2 border-primary shadow-2xl shadow-primary/10 relative overflow-hidden flex flex-col">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary/40 via-primary to-primary/40" />
            <CardHeader className="pb-4 pt-8 px-8">
              <div className="flex items-center justify-between">
                <div>
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-bold mb-3">Premium</Badge>
                  <div className="flex items-end gap-1.5">
                    <span className="text-5xl font-extrabold tracking-tighter">{premiumPerMonthLabel}</span>
                    <span className="text-lg text-muted-foreground font-semibold mb-2">/month</span>
                  </div>
                  {isAnnual && annualDollars != null ? (
                    <p className="text-muted-foreground font-medium text-sm mt-1">15-day free trial · billed ${fmt(annualDollars)}/year after · cancel anytime</p>
                  ) : (
                    <p className="text-muted-foreground font-medium text-sm mt-1">15-day free trial · cancel anytime, no hidden fees</p>
                  )}
                  {premiumDiscounted != null && premiumBilled != null && (
                    <p className="text-sm font-bold text-primary mt-2">
                      First payment{" "}
                      <span className="line-through text-muted-foreground font-medium">${fmt(premiumBilled)}</span>{" "}
                      ${fmt(premiumDiscounted)} with launch offer
                    </p>
                  )}
                </div>
                <div className="bg-primary/10 rounded-2xl p-3">
                  <Zap className="w-7 h-7 text-primary" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6 flex flex-col flex-1">
              <ul className="space-y-3 flex-1">
                {premiumFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary" strokeWidth={3} />
                    </div>
                    <span className="font-medium">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                size="lg"
                className="w-full h-13 text-base font-bold shadow-lg shadow-primary/25 hover:-translate-y-1 transition-transform"
                onClick={() => handleCheckout(selectedPremium?.id)}
                disabled={loadingPriceId != null || fetchingProducts}
                data-testid="button-checkout-premium"
              >
                {loadingPriceId === selectedPremium?.id ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Opening checkout…</>
                ) : fetchingProducts ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Loading…</>
                ) : (
                  <>Start 15-day free trial<ArrowRight className="ml-2 h-5 w-5" /></>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Agency */}
          <Card className="border-2 shadow-lg relative overflow-hidden flex flex-col">
            <CardHeader className="pb-4 pt-8 px-8">
              <div className="flex items-center justify-between">
                <div>
                  <Badge variant="secondary" className="font-bold mb-3">Agency</Badge>
                  <div className="flex items-end gap-1.5">
                    <span className="text-5xl font-extrabold tracking-tighter">
                      {agencyDollars != null ? `$${fmt(agencyDollars)}` : "—"}
                    </span>
                    <span className="text-lg text-muted-foreground font-semibold mb-2">/month</span>
                  </div>
                  <p className="text-muted-foreground font-medium text-sm mt-1">15-day free trial · unlimited + priority · cancel anytime</p>
                  {agencyDiscounted != null && agencyDollars != null && (
                    <p className="text-sm font-bold text-primary mt-2">
                      First payment{" "}
                      <span className="line-through text-muted-foreground font-medium">${fmt(agencyDollars)}</span>{" "}
                      ${fmt(agencyDiscounted)} with launch offer
                    </p>
                  )}
                </div>
                <div className="bg-primary/10 rounded-2xl p-3">
                  <Building2 className="w-7 h-7 text-primary" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6 flex flex-col flex-1">
              <ul className="space-y-3 flex-1">
                {agencyFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary" strokeWidth={3} />
                    </div>
                    <span className="font-medium">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                size="lg"
                variant="outline"
                className="w-full h-13 text-base font-bold border-primary/40 text-primary hover:bg-primary/5"
                onClick={() => handleCheckout(agency?.id)}
                disabled={loadingPriceId != null || fetchingProducts || !agency}
                data-testid="button-checkout-agency"
              >
                {loadingPriceId === agency?.id ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Opening checkout…</>
                ) : (
                  <>Start free trial<ArrowRight className="ml-2 h-5 w-5" /></>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Credit pack */}
        {creditPack && (
          <Card className="mt-6 border-2 border-dashed">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 rounded-2xl p-3">
                  <Coins className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Not ready to subscribe?</h3>
                  <p className="text-muted-foreground text-sm">
                    Get {creditPack.credits} caption generations for ${creditDollars != null ? fmt(creditDollars) : "—"} — one-time, no subscription.
                  </p>
                </div>
              </div>
              <Button
                size="lg"
                variant="secondary"
                className="font-bold shrink-0"
                onClick={buyCredits}
                disabled={buyingCredits}
                data-testid="button-buy-credits"
              >
                {buyingCredits ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Opening…</>
                ) : (
                  <>Buy {creditPack.credits} credits — ${creditDollars != null ? fmt(creditDollars) : "—"}</>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        <p className="text-center text-sm text-muted-foreground mt-8">
          Secured by Stripe. Your payment info is never stored on our servers.
        </p>
      </main>
    </div>
  );
}
