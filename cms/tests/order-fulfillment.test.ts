import { describe, expect, test, vi } from 'vitest';
import type { Core } from '@strapi/strapi';
import { fulfillOrderFromStripeSession } from '../src/utils/order-fulfillment';

describe('order fulfillment state transitions', () => {
  test('marks order paid and reserves available products on payment', async () => {
    const updateOrder = vi.fn(async () => ({}));
    const updateProduct = vi.fn(async () => ({}));
    const publishProduct = vi.fn(async () => ({}));

    const mockStrapi = {
      documents(uid: string) {
        if (uid === 'api::order.order') {
          return {
            findFirst: async () => ({
              documentId: 'ord_1',
              status: 'pending',
              items: [{ productDocumentId: 'prod_1', slug: 'cessna-172s-skyhawk', name: 'Cessna', qty: 1, unitPriceUsd: 419620, depositUsd: 20981 }],
            }),
            update: updateOrder,
          };
        }
        return {
          findMany: async () => [
            { documentId: 'prod_1', slug: 'cessna-172s-skyhawk', availability: 'available', stock: 1 },
          ],
          update: updateProduct,
          publish: publishProduct,
        };
      },
    } as unknown as Core.Strapi;

    const result = await fulfillOrderFromStripeSession(mockStrapi, 'cs_test_123');
    expect(result).toEqual({
      orderDocumentId: 'ord_1',
      status: 'paid',
      reservedSlugs: ['cessna-172s-skyhawk'],
    });
    expect(updateProduct).toHaveBeenCalledWith({
      documentId: 'prod_1',
      data: { availability: 'reserved', stock: 0 },
    });
    expect(publishProduct).toHaveBeenCalledWith({ documentId: 'prod_1' });
    expect(updateOrder).toHaveBeenCalledWith({
      documentId: 'ord_1',
      data: { status: 'paid' },
    });
  });

  test('marks order refund_due when product was reserved concurrently', async () => {
    const updateOrder = vi.fn(async () => ({}));
    const updateProduct = vi.fn(async () => ({}));

    const mockStrapi = {
      documents(uid: string) {
        if (uid === 'api::order.order') {
          return {
            findFirst: async () => ({
              documentId: 'ord_2',
              status: 'pending',
              items: [{ productDocumentId: 'prod_1', slug: 'cessna-172s-skyhawk', name: 'Cessna', qty: 1, unitPriceUsd: 419620, depositUsd: 20981 }],
            }),
            update: updateOrder,
          };
        }
        return {
          findMany: async () => [
            { documentId: 'prod_1', slug: 'cessna-172s-skyhawk', availability: 'reserved', stock: 0 },
          ],
          update: updateProduct,
        };
      },
    } as unknown as Core.Strapi;

    const result = await fulfillOrderFromStripeSession(mockStrapi, 'cs_test_456');
    expect(result?.status).toBe('refund_due');
    expect(updateProduct).not.toHaveBeenCalled();
    expect(updateOrder).toHaveBeenCalledWith({
      documentId: 'ord_2',
      data: { status: 'refund_due' },
    });
  });
});
