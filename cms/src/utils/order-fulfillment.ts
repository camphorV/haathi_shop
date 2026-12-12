import type { Core } from '@strapi/strapi';

export interface OrderItemSnapshot {
  productDocumentId: string;
  name: string;
  slug: string;
  qty: number;
  unitPriceUsd: number;
  depositUsd: number;
}

export interface FulfillmentResult {
  orderDocumentId: string;
  status: 'paid' | 'refund_due' | 'already_processed';
  reservedSlugs: string[];
}

export async function fulfillOrderFromStripeSession(
  strapiInstance: Core.Strapi,
  stripeSessionId: string,
): Promise<FulfillmentResult | null> {
  const order = await strapiInstance.documents('api::order.order').findFirst({
    filters: { stripeSessionId },
    populate: ['items'],
  });

  if (!order) {
    return null;
  }

  if (order.status !== 'pending') {
    return {
      orderDocumentId: order.documentId,
      status: 'already_processed',
      reservedSlugs: [],
    };
  }

  const items = (order.items ?? []) as unknown as OrderItemSnapshot[];
  const docIds = items.map((item) => item.productDocumentId).filter(Boolean);
  if (docIds.length === 0) {
    await strapiInstance.documents('api::order.order').update({
      documentId: order.documentId,
      data: { status: 'refund_due' },
    });
    return {
      orderDocumentId: order.documentId,
      status: 'refund_due',
      reservedSlugs: [],
    };
  }

  const products = await strapiInstance.documents('api::product.product').findMany({
    filters: { documentId: { $in: docIds } },
    status: 'published',
  });

  const allAvailable =
    products.length === docIds.length && products.every((product) => product.availability === 'available');

  if (!allAvailable) {
    await strapiInstance.documents('api::order.order').update({
      documentId: order.documentId,
      data: { status: 'refund_due' },
    });
    return {
      orderDocumentId: order.documentId,
      status: 'refund_due',
      reservedSlugs: [],
    };
  }

  const reservedSlugs: string[] = [];
  for (const product of products) {
    const nextStock = Math.max(0, Number(product.stock ?? 1) - 1);
    await strapiInstance.documents('api::product.product').update({
      documentId: product.documentId,
      data: {
        availability: nextStock === 0 ? 'reserved' : 'available',
        stock: nextStock,
      },
    });
    await strapiInstance.documents('api::product.product').publish({
      documentId: product.documentId,
    });
    if (product.slug) {
      reservedSlugs.push(product.slug);
    }
  }

  await strapiInstance.documents('api::order.order').update({
    documentId: order.documentId,
    data: { status: 'paid' },
  });

  return {
    orderDocumentId: order.documentId,
    status: 'paid',
    reservedSlugs,
  };
}
