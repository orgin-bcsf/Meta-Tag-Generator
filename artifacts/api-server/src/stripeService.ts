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

  async createCheckoutSession(
    customerId: string,
    priceId: string,
    successUrl: string,
    cancelUrl: string,
    couponId?: string,
    trialDays?: number,
  ) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      ...(trialDays ? { subscription_data: { trial_period_days: trialDays } } : {}),
      success_url: successUrl,
      cancel_url: cancelUrl,
      ...(couponId ? { discounts: [{ coupon: couponId }] } : {}),
    });
  }

  // Snapshot of a customer's subscription history, used to gate free trials
  // (first-ever subscription only) and to block duplicate subscriptions.
  async getSubscriptionSnapshot(customerId: string) {
    const stripe = await getUncachableStripeClient();
    const subs = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 100,
    });
    const currentStatuses = new Set(['active', 'trialing', 'past_due', 'unpaid', 'incomplete']);
    return {
      hasCurrent: subs.data.some((s) => currentStatuses.has(s.status)),
      everSubscribed: subs.data.length > 0,
    };
  }

  // One-time purchase of a caption credit pack. The clerkId and credit amount
  // travel in the session metadata so the webhook can grant credits to the
  // right user idempotently after payment completes.
  async createCreditCheckoutSession(
    customerId: string,
    clerkId: string,
    credits: number,
    amount: number,
    successUrl: string,
    cancelUrl: string,
  ) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: amount,
            product_data: {
              name: `${credits} Caption Credits`,
              description: `${credits} AI caption generations for CapGen.`,
            },
          },
        },
      ],
      metadata: { clerkId, credits: String(credits) },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
  }

  // Idempotently ensure the launch discount coupon exists. Uses a fixed coupon
  // id so repeated startups are safe — Stripe returns a conflict for a
  // duplicate id, which we treat as "already created".
  async ensureLaunchCoupon(id: string, percentOff: number) {
    const stripe = await getUncachableStripeClient();
    try {
      await stripe.coupons.retrieve(id);
      return;
    } catch {
      // Not found — create it below.
    }
    try {
      await stripe.coupons.create({
        id,
        percent_off: percentOff,
        duration: 'once',
        name: `Launch offer — ${percentOff}% off`,
      });
      logger.info({ id, percentOff }, 'Created launch coupon');
    } catch (err: any) {
      if (err?.code === 'resource_already_exists') return;
      throw err;
    }
  }

  // Idempotently ensure a distinct Agency product + monthly price exists. The
  // product is tagged with metadata.plan='agency' so the webhook can map a
  // subscription back to the agency tier.
  async ensureAgencyPrice(monthlyAmount: number) {
    const stripe = await getUncachableStripeClient();

    const products = await stripe.products.list({ active: true, limit: 100 });
    const existing = products.data.find((p) => p.metadata?.plan === 'agency');

    let productId: string;
    if (existing) {
      productId = existing.id;
      const prices = await stripe.prices.list({ product: productId, active: true, limit: 100 });
      if (prices.data.some((p) => p.recurring?.interval === 'month')) {
        return;
      }
    } else {
      const product = await stripe.products.create(
        {
          name: 'Agency Plan',
          description: 'Unlimited AI captions & hashtags with priority processing, built for agencies and teams.',
          metadata: { plan: 'agency' },
        },
        { idempotencyKey: 'capgen-agency-product' },
      );
      productId = product.id;
    }

    await stripe.prices.create(
      {
        product: productId,
        unit_amount: monthlyAmount,
        currency: 'usd',
        recurring: { interval: 'month' },
      },
      { idempotencyKey: `capgen-agency-price-${productId}-${monthlyAmount}` },
    );
    logger.info({ product: productId, monthlyAmount }, 'Created agency price');
  }

  // Determines a subscription's plan tier by inspecting the product backing its
  // price. Defaults to 'premium' for any paid subscription that isn't tagged
  // as agency.
  async resolvePlanForSubscription(subscriptionId: string): Promise<'premium' | 'agency'> {
    try {
      const stripe = await getUncachableStripeClient();
      const sub = await stripe.subscriptions.retrieve(subscriptionId, {
        expand: ['items.data.price.product'],
      });
      const product = sub.items.data[0]?.price?.product;
      if (product && typeof product !== 'string' && !('deleted' in product && product.deleted)) {
        if ((product as any).metadata?.plan === 'agency') return 'agency';
      }
    } catch (err) {
      logger.error({ err, subscriptionId }, 'Failed to resolve plan for subscription');
    }
    return 'premium';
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
    const plan = await this.resolvePlanForSubscription(subscriptionId);
    await storage.updateUserStripeInfo(user.clerkId, { stripeSubscriptionId: subscriptionId });
    await storage.updateUserEntitlement(user.clerkId, { isPremium: true, plan });
    logger.info({ clerkId: user.clerkId, plan }, 'User subscription activated');
  }

  // Grants credits for a completed one-time purchase. Idempotent via the
  // checkout session id so duplicate webhook deliveries don't double-credit.
  async handleCreditPurchase(sessionId: string, clerkId: string, credits: number) {
    const granted = await storage.grantPurchasedCredits(sessionId, clerkId, credits);
    if (!granted) {
      logger.info({ sessionId }, 'Credit purchase already processed; skipping');
      return;
    }
    logger.info({ clerkId, credits }, 'Credits granted');
  }

  async handleSubscriptionCancelled(stripeCustomerId: string) {
    const user = await storage.getUserByStripeCustomerId(stripeCustomerId);
    if (!user) {
      logger.error({ stripeCustomerId }, 'No user found for Stripe customer ID during cancellation');
      return;
    }

    // Only downgrade if the customer has no other live subscription — a
    // cancelled duplicate must never strip premium from a still-paying user.
    try {
      const stripe = await getUncachableStripeClient();
      const [active, trialing] = await Promise.all([
        stripe.subscriptions.list({ customer: stripeCustomerId, status: 'active', limit: 10 }),
        stripe.subscriptions.list({ customer: stripeCustomerId, status: 'trialing', limit: 10 }),
      ]);
      const remaining = [...active.data, ...trialing.data];
      if (remaining.length > 0) {
        const keep = remaining[0];
        const plan = await this.resolvePlanForSubscription(keep.id);
        await storage.updateUserStripeInfo(user.clerkId, { stripeSubscriptionId: keep.id });
        await storage.updateUserEntitlement(user.clerkId, { isPremium: true, plan });
        logger.info(
          { clerkId: user.clerkId, subscriptionId: keep.id, plan },
          'Subscription cancelled but another live subscription remains; premium kept',
        );
        return;
      }
    } catch (err) {
      logger.error({ err, stripeCustomerId }, 'Failed to check remaining subscriptions; proceeding with downgrade');
    }

    await storage.updateUserStripeInfo(user.clerkId, { stripeSubscriptionId: undefined });
    await storage.updateUserEntitlement(user.clerkId, { isPremium: false, plan: 'free' });
    logger.info({ clerkId: user.clerkId }, 'User downgraded from premium');
  }
}

export const stripeService = new StripeService();
