import app from "./app";
import { logger } from "./lib/logger";
import { runMigrations } from "stripe-replit-sync";
import { getStripeSync } from "./stripeClient";
import { stripeService } from "./stripeService";
import { LAUNCH_COUPON_ID, LAUNCH_OFFER_PERCENT_OFF } from "./lib/launchOffer";

// Prices in the smallest currency unit (cents).
const ANNUAL_PRICE_AMOUNT = 7900; // ~$79/yr premium
const AGENCY_PRICE_AMOUNT = 2900; // $29/mo agency

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function initStripe() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required for Stripe integration.');
  }

  try {
    logger.info('Initializing Stripe schema...');
    await runMigrations({ databaseUrl });
    logger.info('Stripe schema ready');

    const stripeSync = await getStripeSync();

    logger.info('Setting up managed webhook...');
    const webhookBaseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
    await stripeSync.findOrCreateManagedWebhook(`${webhookBaseUrl}/api/stripe/webhook`);
    logger.info('Webhook configured');

    // Idempotently ensure our pricing objects exist (annual price, agency tier,
    // launch coupon). Each is guarded so a failure never blocks startup.
    try {
      await stripeService.ensureAnnualPrice(ANNUAL_PRICE_AMOUNT);
    } catch (err) {
      logger.error({ err }, 'Failed to ensure annual price');
    }
    try {
      await stripeService.ensureAgencyPrice(AGENCY_PRICE_AMOUNT);
    } catch (err) {
      logger.error({ err }, 'Failed to ensure agency price');
    }
    try {
      await stripeService.ensureLaunchCoupon(LAUNCH_COUPON_ID, LAUNCH_OFFER_PERCENT_OFF);
    } catch (err) {
      logger.error({ err }, 'Failed to ensure launch coupon');
    }

    stripeSync.syncBackfill()
      .then(() => logger.info('Stripe data synced'))
      .catch((err) => logger.error({ err }, 'Error syncing Stripe data'));
  } catch (err) {
    logger.error({ err }, 'Failed to initialize Stripe');
    throw err;
  }
}

await initStripe();

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
