import { storage } from './storage';
import { getUncachableStripeClient } from './stripeClient';
import { logger } from './lib/logger';

export class StripeService {
  async createCustomer(email: string, clerkId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.customers.create({
      email,
      metadata: { clerkId },
    });
  }

  async createCheckoutSession(customerId: string, priceId: string, successUrl: string, cancelUrl: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
  }

  // Ensures the premium subscription product has a yearly price. Targets only
  // the product that backs the existing monthly recurring price (the premium
  // SKU) rather than mutating every active product. Uses a deterministic
  // idempotency key so concurrent startups across autoscale instances can
  // never create duplicate yearly prices.
  async ensureAnnualPrice(annualAmount: number) {
    const stripe = await getUncachableStripeClient();

    const recurringPrices = await stripe.prices.list({ active: true, type: 'recurring', limit: 100 });
    const monthly = recurringPrices.data.find((p) => p.recurring?.interval === 'month');
    if (!monthly || !monthly.product) {
      return;
    }

    const productId = typeof monthly.product === 'string' ? monthly.product : monthly.product.id;

    const productPrices = await stripe.prices.list({ product: productId, active: true, limit: 100 });
    const hasYearly = productPrices.data.some((p) => p.recurring?.interval === 'year');
    if (hasYearly) {
      return;
    }

    await stripe.prices.create(
      {
        product: productId,
        unit_amount: annualAmount,
        currency: monthly.currency,
        recurring: { interval: 'year' },
      },
      { idempotencyKey: `capgen-annual-price-${productId}-${annualAmount}` },
    );
    logger.info({ product: productId, annualAmount }, 'Created annual price');
  }

  async createCustomerPortalSession(customerId: string, returnUrl: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
  }

  async handleSubscriptionActivated(stripeCustomerId: string, subscriptionId: string) {
    const user = await storage.getUserByStripeCustomerId(stripeCustomerId);
    if (!user) {
      logger.error({ stripeCustomerId }, 'No user found for Stripe customer ID');
      return;
    }
    await storage.updateUserStripeInfo(user.clerkId, { stripeSubscriptionId: subscriptionId });
    await storage.setUserPremium(user.clerkId, true);
    logger.info({ clerkId: user.clerkId }, 'User upgraded to premium');
  }

  async handleSubscriptionCancelled(stripeCustomerId: string) {
    const user = await storage.getUserByStripeCustomerId(stripeCustomerId);
    if (!user) {
      logger.error({ stripeCustomerId }, 'No user found for Stripe customer ID during cancellation');
      return;
    }
    await storage.updateUserStripeInfo(user.clerkId, { stripeSubscriptionId: undefined });
    await storage.setUserPremium(user.clerkId, false);
    logger.info({ clerkId: user.clerkId }, 'User downgraded from premium');
  }
}

export const stripeService = new StripeService();
