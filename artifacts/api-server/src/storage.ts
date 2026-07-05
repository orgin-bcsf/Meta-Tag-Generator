import { sql, eq, and, lt, gt } from 'drizzle-orm';
import { db, usersTable, creditGrantsTable } from '@workspace/db';

export class Storage {
  async getProduct(productId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE id = ${productId}`
    );
    return result.rows[0] || null;
  }

  async listProductsWithPrices(active = true) {
    const result = await db.execute(
      sql`
        WITH paginated_products AS (
          SELECT id, name, description, metadata, active
          FROM stripe.products
          WHERE active = ${active}
          ORDER BY id
        )
        SELECT
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.active as product_active,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring,
          pr.active as price_active
        FROM paginated_products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        ORDER BY p.id, pr.unit_amount
      `
    );
    return result.rows;
  }

  async getSubscription(subscriptionId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.subscriptions WHERE id = ${subscriptionId}`
    );
    return result.rows[0] || null;
  }

  async getUser(clerkId: string) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
    return user || null;
  }

  async upsertUser(clerkId: string, email: string) {
    const [user] = await db
      .insert(usersTable)
      .values({ clerkId, email, isPremium: false })
      .onConflictDoUpdate({
        target: usersTable.clerkId,
        set: { email },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(clerkId: string, stripeInfo: {
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
  }) {
    const [user] = await db
      .update(usersTable)
      .set(stripeInfo)
      .where(eq(usersTable.clerkId, clerkId))
      .returning();
    return user;
  }

  // Atomically consume one free generation for a non-premium user. The
  // conditional WHERE makes check-and-increment a single DB operation so
  // concurrent requests can never exceed the limit (no TOCTOU race). Returns
  // the updated row when a credit was consumed, or null when none remained.
  async consumeFreeGeneration(clerkId: string, limit: number) {
    const [user] = await db
      .update(usersTable)
      .set({ freeGenerationsUsed: sql`${usersTable.freeGenerationsUsed} + 1` })
      .where(
        and(
          eq(usersTable.clerkId, clerkId),
          eq(usersTable.isPremium, false),
          lt(usersTable.freeGenerationsUsed, limit),
        ),
      )
      .returning();
    return user ?? null;
  }

  async setUserPremium(clerkId: string, isPremium: boolean) {
    const [user] = await db
      .update(usersTable)
      .set({ isPremium })
      .where(eq(usersTable.clerkId, clerkId))
      .returning();
    return user;
  }

  // Sets the paid entitlement (premium flag + tier) in a single write. Used by
  // the Stripe webhook when a subscription activates, changes tier, or cancels.
  async updateUserEntitlement(clerkId: string, entitlement: { isPremium: boolean; plan: string }) {
    const [user] = await db
      .update(usersTable)
      .set({ isPremium: entitlement.isPremium, plan: entitlement.plan })
      .where(eq(usersTable.clerkId, clerkId))
      .returning();
    return user;
  }

  // Atomically consume one purchased credit. Conditional WHERE makes
  // check-and-decrement a single operation so credits can't go negative or be
  // double-spent under concurrent requests. Returns the row when a credit was
  // consumed, or null when the balance was empty.
  async consumeCredit(clerkId: string) {
    const [user] = await db
      .update(usersTable)
      .set({ credits: sql`${usersTable.credits} - 1` })
      .where(and(eq(usersTable.clerkId, clerkId), gt(usersTable.credits, 0)))
      .returning();
    return user ?? null;
  }

  // Grants purchased credits idempotently AND atomically. The idempotency
  // marker insert and the balance increment run in a single transaction, so a
  // crash or failure can never leave a purchase marked "processed" without the
  // credits actually being added (which would permanently lose paid credits).
  // Returns true only when this session was newly processed (credits granted);
  // false when the webhook was already processed for this session id.
  async grantPurchasedCredits(sessionId: string, clerkId: string, credits: number): Promise<boolean> {
    return await db.transaction(async (tx) => {
      const rows = await tx
        .insert(creditGrantsTable)
        .values({ sessionId, clerkId, credits })
        .onConflictDoNothing({ target: creditGrantsTable.sessionId })
        .returning();
      if (rows.length === 0) return false;
      await tx
        .update(usersTable)
        .set({ credits: sql`${usersTable.credits} + ${credits}` })
        .where(eq(usersTable.clerkId, clerkId));
      return true;
    });
  }

  async getUserByStripeCustomerId(stripeCustomerId: string) {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.stripeCustomerId, stripeCustomerId));
    return user || null;
  }
}

export const storage = new Storage();
