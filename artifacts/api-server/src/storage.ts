import { sql, eq } from 'drizzle-orm';
import { db, usersTable } from '@workspace/db';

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

  async setUserPremium(clerkId: string, isPremium: boolean) {
    const [user] = await db
      .update(usersTable)
      .set({ isPremium })
      .where(eq(usersTable.clerkId, clerkId))
      .returning();
    return user;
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
