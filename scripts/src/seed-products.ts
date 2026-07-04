import { getUncachableStripeClient } from './stripeClient';

async function createProducts() {
  try {
    const stripe = await getUncachableStripeClient();
    console.log('Checking for existing Premium Plan product...');

    const existingProducts = await stripe.products.search({
      query: "name:'Premium Plan' AND active:'true'",
    });

    if (existingProducts.data.length > 0) {
      const existing = existingProducts.data[0];
      console.log(`Premium Plan already exists: ${existing.id}`);
      const prices = await stripe.prices.list({ product: existing.id, active: true });
      for (const price of prices.data) {
        console.log(`  Price: $${(price.unit_amount ?? 0) / 100}/${(price.recurring as any)?.interval} (${price.id})`);
      }
      return;
    }

    console.log('Creating Premium Plan product...');
    const product = await stripe.products.create({
      name: 'Premium Plan',
      description: 'Unlimited AI caption & hashtag generation for short-form video creators.',
    });
    console.log(`Created product: ${product.name} (${product.id})`);

    const monthlyPrice = await stripe.prices.create({
      product: product.id,
      unit_amount: 900,
      currency: 'usd',
      recurring: { interval: 'month' },
    });
    console.log(`Created monthly price: $9.00/month (${monthlyPrice.id})`);

    console.log('\nDone! Webhooks will sync this data to your database automatically.');
    console.log(`Product ID: ${product.id}`);
    console.log(`Price ID:   ${monthlyPrice.id}`);
  } catch (error: any) {
    console.error('Error creating products:', error.message);
    process.exit(1);
  }
}

createProducts();
