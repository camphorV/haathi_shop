import { describe, expect, test } from 'vitest';
import { productSchema } from '@/lib/strapi/schemas';

describe('Strapi Zod boundary validation', () => {
  test('parses valid Strapi 5 flat product payload', () => {
    const parsed = productSchema.safeParse({
      documentId: 'prod_doc_1',
      name: 'Triton 3300/6',
      slug: 'triton-3300-6',
      priceUsd: 5350000,
      priceType: 'fixed',
      estimated: false,
      condition: 'new',
      stock: 1,
      availability: 'available',
      featured: false,
      images: [{ url: '/uploads/triton.jpg', alternativeText: 'Triton 3300/6' }],
      specs: [{ group: 'Capacity', label: 'Occupants', value: '6', unit: 'persons' }],
    });
    expect(parsed.success).toBe(true);
  });

  test('rejects malformed product payload loudly', () => {
    const parsed = productSchema.safeParse({
      documentId: 'prod_doc_1',
      name: 'Broken Asset',
      priceUsd: 'not-a-number',
    });
    expect(parsed.success).toBe(false);
  });
});
