import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import LandingPage from "@/pages/landing";

const queryClient = new QueryClient();

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(35 38% 64%)",
    colorForeground: "hsl(30 8% 12%)",
    colorMutedForeground: "hsl(30 6% 42%)",
    colorDanger: "hsl(0 65% 52%)",
    colorBackground: "hsl(0 0% 100%)",
    colorInput: "hsl(0 0% 100%)",
    colorInputForeground: "hsl(30 8% 12%)",
    colorNeutral: "hsl(35 15% 85%)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "1rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl ring-1 ring-[hsl(35_30%_86%/0.8)]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[hsl(30_8%_12%)] font-bold",
    headerSubtitle: "text-[hsl(30_6%_42%)]",
    socialButtonsBlockButtonText: "text-[hsl(30_8%_12%)] font-semibold",
    formFieldLabel: "text-[hsl(30_8%_12%)] font-semibold",
    footerActionLink: "text-[hsl(30_38%_45%)] font-bold",
    footerActionText: "text-[hsl(30_6%_42%)]",
    dividerText: "text-[hsl(30_6%_42%)]",
    identityPreviewEditButton: "text-[hsl(30_38%_45%)]",
    formFieldSuccessText: "text-green-600",
    alertText: "text-[hsl(30_8%_12%)]",
    logoBox: "mb-2",
    logoImage: "h-10 w-auto",
    socialButtonsBlockButton: "border border-[hsl(35_15%_85%)] hover:border-[hsl(35_38%_64%)] transition-colors",
    formButtonPrimary: "bg-[hsl(35_38%_64%)] text-[hsl(30_18%_15%)] hover:bg-[hsl(35_38%_58%)] font-bold transition-colors",
    formFieldInput: "border border-[hsl(35_15%_85%)] focus:border-[hsl(35_38%_64%)]",
    footerAction: "bg-transparent",
    dividerLine: "bg-[hsl(35_15%_88%)]",
    alert: "bg-[hsl(0_65%_52%/0.08)] border border-[hsl(0_65%_52%/0.25)]",
    otpCodeFieldInput: "border border-[hsl(35_15%_85%)]",
    formFieldRow: "gap-2",
    main: "gap-5",
  },
};

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-background p-4">
      {/* Ambient animated champagne-gold background */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[hsl(35_65%_70%/0.35)] blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 30, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-[hsl(30_55%_74%/0.3)] blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, -40, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/4 h-72 w-72 rounded-full bg-[hsl(42_75%_80%/0.25)] blur-3xl"
        animate={{ x: [0, 50, -20, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white/95 shadow-xl ring-1 ring-[hsl(35_30%_86%/0.8)] backdrop-blur-sm lg:grid-cols-2"
      >
        <div className="relative order-first aspect-video min-w-0 bg-black lg:aspect-auto lg:min-h-full">
          <iframe
            src="/autocaption-promo/"
            title="See AutoCaption in action"
            className="absolute inset-0 h-full w-full border-0"
            allow="autoplay; encrypted-media; fullscreen"
            loading="lazy"
          />
        </div>
        <div className="flex min-w-0 items-center justify-center p-6 sm:p-10">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function SignInPage() {
  return (
    <AuthLayout>
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </AuthLayout>
  );
}

function SignUpPage() {
  return (
    <AuthLayout>
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </AuthLayout>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Dashboard />
      </Show>
      <Show when="signed-out">
        <LandingPage />
      </Show>
    </>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to your CapGen account",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Start generating viral captions today",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkQueryClientCacheInvalidator />
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
