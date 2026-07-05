import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import { logger } from "./lib/logger";
import { WebhookHandlers } from "./webhookHandlers";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// CRITICAL: Stripe webhook must be registered BEFORE express.json()
// It needs the raw Buffer body for signature verification
app.post(
  '/api/stripe/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res): Promise<void> => {
    const signature = req.headers['stripe-signature'];
    if (!signature) {
      res.status(400).json({ error: 'Missing stripe-signature' });
      return;
    }

    const sig = Array.isArray(signature) ? signature[0] : signature;

    if (!Buffer.isBuffer(req.body)) {
      logger.error('Stripe webhook body is not a Buffer — express.json() ran too early');
      res.status(500).json({ error: 'Webhook processing error' });
      return;
    }

    // Stage 1: signature verification + stripe sync. A failure here is either a
    // forged/invalid signature or a malformed payload — respond 400.
    try {
      await WebhookHandlers.processWebhook(req.body as Buffer, sig);
    } catch (err: any) {
      logger.error({ err }, 'Stripe webhook signature/sync error');
      res.status(400).json({ error: 'Webhook verification failed' });
      return;
    }

    // Stage 2: app-specific entitlement/credit updates. These mutate paid state,
    // so a failure MUST return a non-2xx status so Stripe retries the event.
    // Both subscription activation and credit granting are idempotent, so
    // retries are safe and cannot double-apply.
    try {
      const rawEvent = JSON.parse(req.body.toString()) as { type: string; data: { object: any } };
      await WebhookHandlers.handlePremiumUpdate(rawEvent.type, rawEvent.data.object);
    } catch (premiumErr) {
      logger.error({ premiumErr }, 'Failed to apply premium/credit update from webhook — asking Stripe to retry');
      res.status(500).json({ error: 'Webhook processing error' });
      return;
    }

    res.status(200).json({ received: true });
  }
);

app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

app.use(cors({ credentials: true, origin: true }));
app.use(cookieParser());
// Voice chat sends base64-encoded audio that exceeds the default JSON body
// limit. Register a larger parser for this route before the global parser so
// the global express.json() sees the body already parsed and skips it.
app.use("/api/openai/voice-chat", express.json({ limit: "25mb" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env.CLERK_PUBLISHABLE_KEY,
    ),
  })),
);

app.use("/api", router);

export default app;
