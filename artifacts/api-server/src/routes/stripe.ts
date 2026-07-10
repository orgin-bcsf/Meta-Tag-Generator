import { Router, type IRouter } from 'express';
import { storage } from '../storage';
import { stripeService } from '../stripeService';
import { requireAuth } from '../middlewares/requireAuth';
import { logger } from '../lib/logger';
import { getOrCreateUser, freeGenerationsRemaining, FREE_GENERATION_LIMIT, CREDIT_PACK } from '../lib/users';
import {
  isLaunchOfferActive,
  LAUNCH_COUPON_ID,
} from '../lib/launchOffer';

const router: IRouter = Router();

router.get('/stripe/products', async (_req, res): Promise<void> => {
  try {
    const rows = await storage.listProductsWithPrices();
    const productsMap = new Map<string, any>();
    for (const row of rows) {
      if (!productsMap.has(row.product_id as string)) {
        productsMap.set(row.product_id as string, {
          id: row.product_id,
          name: row.product_name,
          description: row.product_description,
          prices: [],
        });
      }
      if (row.price_id) {
        productsMap.get(row.product_id as string).prices.push({
          id: row.price_id,
          unitAmount: row.unit_amount,
          currency: row.currency,
          recurring: row.recurring,
        });
      }
    }
    res.json({ data: Array.from(productsMap.values()) });
  } catch (err) {
    logger.error({ err }, 'Failed to list products');
    res.status(500).json({ error: 'Failed to list products' });
  }
});

router.post('/stripe/checkout', requireAuth, async (req: any, res): Promise<void> => {
  try {
    const { priceId } = req.body;
    if (!priceId) {
      res.status(400).json({ error: 'priceId is required' });
      return;
    }

    const clerkId: string = req.userId;
    const user = await getOrCreateUser(clerkId);

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripeService.createCustomer(user.email, clerkId);
      await storage.updateUserStripeInfo(clerkId, { stripeCustomerId: customer.id });
      customerId = customer.id;
    }

    const host = req.headers.host ?? process.env.REPLIT_DOMAINS?.split(',')[0];
    const baseUrl = `https://${host}`;

    // Block duplicate subscriptions and grant the free trial only on a
    // customer's first-ever subscription (prevents trial farming).
    const snapshot = await stripeService.getSubscriptionSnapshot(customerId);
    if (snapshot.hasCurrent) {
      res.status(409).json({ error: 'already_subscribed' });
      return;
    }
    const trialDays = snapshot.everSubscribed ? undefined : 15;

    // Apply the launch discount to the first payment while the offer is live.
    const couponId = isLaunchOfferActive() ? LAUNCH_COUPON_ID : undefined;

    const session = await stripeService.createCheckoutSession(
      customerId,
      priceId,
      `${baseUrl}/?checkout=success`,
      `${baseUrl}/?checkout=cancelled`,
      couponId,
      trialDays,
    );

    res.json({ url: session.url });
  } catch (err) {
    logger.error({ err }, 'Failed to create checkout session');
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// One-time purchase of a caption credit pack (no subscription required).
router.post('/stripe/credits/checkout', requireAuth, async (req: any, res): Promise<void> => {
  try {
    const clerkId: string = req.userId;
    const user = await getOrCreateUser(clerkId);

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripeService.createCustomer(user.email, clerkId);
      await storage.updateUserStripeInfo(clerkId, { stripeCustomerId: customer.id });
      customerId = customer.id;
    }

    const host = req.headers.host ?? process.env.REPLIT_DOMAINS?.split(',')[0];
    const baseUrl = `https://${host}`;

    const session = await stripeService.createCreditCheckoutSession(
      customerId,
      clerkId,
      CREDIT_PACK.credits,
      CREDIT_PACK.amount,
      `${baseUrl}/?credits=success`,
      `${baseUrl}/?credits=cancelled`,
    );

    res.json({ url: session.url });
  } catch (err) {
    logger.error({ err }, 'Failed to create credit checkout session');
    res.status(500).json({ error: 'Failed to create credit checkout session' });
  }
});

router.post('/stripe/portal', requireAuth, async (req: any, res): Promise<void> => {
  try {
    const clerkId: string = req.userId;
    const user = await storage.getUser(clerkId);

    if (!user?.stripeCustomerId) {
      res.status(400).json({ error: 'No Stripe customer found' });
      return;
    }

    const host = req.headers.host ?? process.env.REPLIT_DOMAINS?.split(',')[0];
    const baseUrl = `https://${host}`;

    const session = await stripeService.createCustomerPortalSession(
      user.stripeCustomerId,
      `${baseUrl}/`,
    );

    res.json({ url: session.url });
  } catch (err) {
    logger.error({ err }, 'Failed to create portal session');
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

router.get('/stripe/subscription-status', requireAuth, async (req: any, res): Promise<void> => {
  try {
    const clerkId: string = req.userId;
    const user = await getOrCreateUser(clerkId);
    // Premium status is per-user and can change at any time (checkout,
    // cancellation, webhook). Never let the browser cache it.
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      isPremium: user.isPremium,
      plan: user.plan,
      credits: user.credits,
      freeGenerationsUsed: user.freeGenerationsUsed,
      freeGenerationsLimit: FREE_GENERATION_LIMIT,
      freeGenerationsRemaining: user.isPremium ? null : freeGenerationsRemaining(user),
    });
  } catch (err) {
    logger.error({ err }, 'Failed to fetch subscription status');
    res.status(500).json({ error: 'Failed to fetch status' });
  }
});

export default router;
