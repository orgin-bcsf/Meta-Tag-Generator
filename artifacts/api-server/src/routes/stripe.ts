import { Router, type IRouter } from 'express';
import { createClerkClient } from '@clerk/express';
import { storage } from '../storage';
import { stripeService } from '../stripeService';
import { requireAuth } from '../middlewares/requireAuth';
import { logger } from '../lib/logger';

const router: IRouter = Router();

async function getOrCreateUser(clerkId: string) {
  let user = await storage.getUser(clerkId);
  if (!user) {
    const clerk = createClerkClient({
      secretKey: process.env.CLERK_SECRET_KEY,
    });
    const clerkUser = await clerk.users.getUser(clerkId);
    const email =
      clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
        ?.emailAddress ??
      clerkUser.emailAddresses[0]?.emailAddress ??
      '';
    user = await storage.upsertUser(clerkId, email);
    logger.info({ clerkId }, 'Auto-created user record on first checkout/status check');
  }
  return user;
}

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

    const session = await stripeService.createCheckoutSession(
      customerId,
      priceId,
      `${baseUrl}/?checkout=success`,
      `${baseUrl}/?checkout=cancelled`,
    );

    res.json({ url: session.url });
  } catch (err) {
    logger.error({ err }, 'Failed to create checkout session');
    res.status(500).json({ error: 'Failed to create checkout session' });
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
    res.json({ isPremium: user?.isPremium ?? false });
  } catch (err) {
    logger.error({ err }, 'Failed to fetch subscription status');
    res.status(500).json({ error: 'Failed to fetch status' });
  }
});

export default router;
