import { getStripeSync } from './stripeClient';
import { stripeService } from './stripeService';
import { logger } from './lib/logger';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature);
  }

  static async handlePremiumUpdate(eventType: string, obj: any): Promise<void> {
    // Subscription activated or reactivated
    if (
      eventType === 'customer.subscription.created' ||
      eventType === 'customer.subscription.updated'
    ) {
      const customerId = typeof obj.customer === 'string' ? obj.customer : obj.customer?.id;
      const subscriptionId = obj.id;
      const status = obj.status;
      if (!customerId) return;

      if (status === 'active' || status === 'trialing') {
        await stripeService.handleSubscriptionActivated(customerId, subscriptionId);
        logger.info({ customerId, subscriptionId, status }, 'Premium activated via webhook');
      } else if (status === 'canceled' || status === 'unpaid' || status === 'past_due') {
        await stripeService.handleSubscriptionCancelled(customerId);
        logger.info({ customerId, status }, 'Premium deactivated via webhook');
      }
      return;
    }

    // Subscription deleted
    if (eventType === 'customer.subscription.deleted') {
      const customerId = typeof obj.customer === 'string' ? obj.customer : obj.customer?.id;
      if (!customerId) return;
      await stripeService.handleSubscriptionCancelled(customerId);
      logger.info({ customerId }, 'Premium cancelled via webhook');
      return;
    }

    // Checkout session completed — reliable trigger for new subscriptions and
    // one-time credit purchases.
    if (eventType === 'checkout.session.completed') {
      const customerId = typeof obj.customer === 'string' ? obj.customer : obj.customer?.id;

      if (obj.mode === 'subscription') {
        const subscriptionId = typeof obj.subscription === 'string' ? obj.subscription : obj.subscription?.id;
        if (customerId && subscriptionId) {
          await stripeService.handleSubscriptionActivated(customerId, subscriptionId);
          logger.info({ customerId, subscriptionId }, 'Premium activated via checkout.session.completed');
        }
        return;
      }

      if (obj.mode === 'payment' && obj.payment_status === 'paid') {
        const clerkId = obj.metadata?.clerkId as string | undefined;
        const credits = Number(obj.metadata?.credits);
        const sessionId = obj.id as string | undefined;
        if (clerkId && sessionId && Number.isFinite(credits) && credits > 0) {
          await stripeService.handleCreditPurchase(sessionId, clerkId, credits);
          logger.info({ customerId, sessionId, credits }, 'Credit purchase completed');
        }
      }
    }
  }
}
