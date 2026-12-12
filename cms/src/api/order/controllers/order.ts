import { factories } from '@strapi/strapi';
import type { Context } from 'koa';
import Stripe from 'stripe';
import { z } from 'zod';
import { computeOrderTotals } from '../../../utils/deposit';
import { fulfillOrderFromStripeSession, type OrderItemSnapshot } from '../../../utils/order-fulfillment';
import { notifyNextRevalidate } from '../../../utils/revalidate';

const checkoutBodySchema = z.object({
  slugs: z.array(z.string().trim().min(1)).min(1, 'Cart is empty').max(20),
});

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key || key === 'sk_test_...' || !key.startsWith('sk_')) {
    return null;
  }
  return new Stripe(key);
}

function generateOrderNumber(): string {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `HS-${stamp}-${rand}`;
}

export default factories.createCoreController('api::order.order', ({ strapi }) => ({
  async find(ctx: Context) {
    const userId = ctx.state.user?.id as number | undefined;
    if (!userId) return ctx.unauthorized('Authentication required');

    const orders = await strapi.documents('api::order.order').findMany({
      filters: { owner: { id: userId } },
      populate: ['items'],
      sort: 'createdAt:desc',
    });
    ctx.body = { data: orders };
  },

  async findOne(ctx: Context) {
    const userId = ctx.state.user?.id as number | undefined;
    if (!userId) return ctx.unauthorized('Authentication required');

    const documentId = String(ctx.params.id ?? '');
    const order = await strapi.documents('api::order.order').findFirst({
      filters: { documentId, owner: { id: userId } },
      populate: ['items'],
    });
    if (!order) return ctx.notFound('Order not found');

    ctx.body = { data: order };
  },

  async mine(ctx: Context) {
    const userId = ctx.state.user?.id as number | undefined;
    if (!userId) return ctx.unauthorized('Authentication required');

    const orders = await strapi.documents('api::order.order').findMany({
      filters: { owner: { id: userId } },
      populate: ['items'],
      sort: 'createdAt:desc',
    });
    ctx.body = { data: orders };
  },

  async checkout(ctx: Context) {
    const user = ctx.state.user as { id?: number; email?: string } | undefined;
    if (!user?.id) return ctx.unauthorized('Authentication required');

    const parsed = checkoutBodySchema.safeParse(ctx.request.body ?? {});
    if (!parsed.success) {
      return ctx.badRequest('Invalid checkout payload', { issues: parsed.error.flatten().fieldErrors });
    }

    const uniqueSlugs = [...new Set(parsed.data.slugs)];
    const found = await strapi.documents('api::product.product').findMany({
      filters: { slug: { $in: uniqueSlugs } },
      status: 'published',
    });

    if (found.length !== uniqueSlugs.length) {
      return ctx.badRequest('One or more selected items could not be found.');
    }

    const unavailable = found.filter((product) => product.availability !== 'available');
    if (unavailable.length > 0) {
      return ctx.badRequest(
        `Unavailable item(s): ${unavailable.map((p) => p.name).join(', ')}. Remove reserved or sold equipment before checkout.`,
      );
    }

    const stripeClient = getStripeClient();
    if (!stripeClient) {
      ctx.status = 503;
      ctx.body = {
        error: {
          status: 503,
          name: 'StripeNotConfiguredError',
          message:
            'Stripe checkout is not configured on the server. Set STRIPE_SECRET_KEY in cms/.env to create a test-mode session.',
        },
      };
      return;
    }

    const totals = computeOrderTotals(found.map((product) => Number(product.priceUsd)));
    const items: OrderItemSnapshot[] = found.map((product, index) => ({
      productDocumentId: product.documentId,
      name: product.name ?? product.slug ?? 'Equipment Asset',
      slug: product.slug ?? product.documentId,
      qty: 1,
      unitPriceUsd: Number(product.priceUsd),
      depositUsd: totals.itemDeposits[index] ?? 0,
    }));

    const siteUrl = process.env.SITE_URL ?? 'http://localhost:3000';
    const orderNumber = generateOrderNumber();

    const session = await stripeClient.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      metadata: {
        orderNumber,
        userId: String(user.id),
      },
      line_items: items.map((item) => ({
        quantity: item.qty,
        price_data: {
          currency: 'usd',
          unit_amount: item.depositUsd * 100,
          product_data: {
            name: `Reservation Deposit: ${item.name}`,
            description: `5% refundable reservation deposit (capped at $25,000) toward ${item.name}`,
          },
        },
      })),
      success_url: `${siteUrl}/checkout/success?order=${encodeURIComponent(orderNumber)}`,
      cancel_url: `${siteUrl}/checkout/cancelled`,
    });

    await strapi.documents('api::order.order').create({
      data: {
        orderNumber,
        owner: user.id,
        customerEmail: user.email ?? null,
        items,
        depositUsd: totals.depositUsd,
        totalListedUsd: totals.totalListedUsd,
        status: 'pending',
        stripeSessionId: session.id,
      },
    });

    ctx.body = { url: session.url, orderNumber };
  },

  async webhook(ctx: Context) {
    const stripeClient = getStripeClient();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    if (!stripeClient || !webhookSecret || webhookSecret === 'whsec_...') {
      ctx.status = 503;
      ctx.body = { error: { message: 'Stripe webhook secret is not configured.' } };
      return;
    }

    let event: Stripe.Event;
    try {
      const rawBody = (ctx.request.body as Record<symbol, string | Buffer>)[Symbol.for('unparsedBody')];
      const signature = ctx.get('stripe-signature');
      event = stripeClient.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch {
      return ctx.badRequest('Invalid Stripe signature');
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === 'paid') {
        const result = await fulfillOrderFromStripeSession(strapi, session.id);
        if (result?.reservedSlugs.length) {
          await notifyNextRevalidate({
            tags: ['products', ...result.reservedSlugs.map((slug) => `product:${slug}`)],
            paths: ['/', ...result.reservedSlugs.map((slug) => `/product/${slug}`)],
          });
        }
      }
    }

    ctx.body = { received: true };
  },
}));
