import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";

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
    colorPrimary: "hsl(46 65% 52%)",
    colorForeground: "hsl(40 18% 92%)",
    colorMutedForeground: "hsl(40 8% 62%)",
    colorDanger: "hsl(0 70% 55%)",
    colorBackground: "hsl(0 0% 10%)",
    colorInput: "hsl(0 0% 16%)",
    colorInputForeground: "hsl(40 18% 92%)",
    colorNeutral: "hsl(0 0% 30%)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "1rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[hsl(0_0%_10%)] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-2xl ring-1 ring-[hsl(46_40%_45%/0.25)]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[hsl(40_18%_92%)] font-bold",
    headerSubtitle: "text-[hsl(40_8%_62%)]",
    socialButtonsBlockButtonText: "text-[hsl(40_18%_92%)] font-semibold",
    formFieldLabel: "text-[hsl(40_18%_92%)] font-semibold",
    footerActionLink: "text-[hsl(46_65%_52%)] font-bold",
    footerActionText: "text-[hsl(40_8%_62%)]",
    dividerText: "text-[hsl(40_8%_62%)]",
    identityPreviewEditButton: "text-[hsl(46_65%_52%)]",
    formFieldSuccessText: "text-green-400",
    alertText: "text-[hsl(40_18%_92%)]",
    logoBox: "mb-2",
    logoImage: "h-10 w-auto",
    socialButtonsBlockButton: "border border-[hsl(0_0%_22%)] hover:border-[hsl(46_65%_52%)] transition-colors",
    formButtonPrimary: "bg-[hsl(46_65%_52%)] text-[hsl(0_0%_8%)] hover:bg-[hsl(46_65%_46%)] font-bold transition-colors",
    formFieldInput: "border border-[hsl(0_0%_22%)] focus:border-[hsl(46_65%_52%)]",
    footerAction: "bg-transparent",
    dividerLine: "bg-[hsl(0_0%_22%)]",
    alert: "bg-[hsl(0_70%_55%/0.12)] border border-[hsl(0_70%_55%/0.3)]",
    otpCodeFieldInput: "border border-[hsl(0_0%_22%)]",
    formFieldRow: "gap-2",
    main: "gap-5",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Dashboard />
      </Show>
      <Show when="signed-out">
        <Redirect to="/sign-in" />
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
