import { z } from 'zod';

export const mediaFormatSchema = z.object({
  url: z.string(),
  width: z.number(),
  height: z.number(),
});

export const mediaSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  url: z.string(),
  alternativeText: z.string().nullable().optional(),
  caption: z.string().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  formats: z.record(z.string(), mediaFormatSchema).nullable().optional(),
});

export const specRowSchema = z.object({
  id: z.number().optional(),
  group: z.string().default('General'),
  label: z.string(),
  value: z.string(),
  unit: z.string().nullable().optional(),
});

export const seoSchema = z.object({
  metaTitle: z.string().nullable().optional(),
  metaDescription: z.string().nullable().optional(),
  keywords: z.string().nullable().optional(),
  canonicalUrl: z.string().nullable().optional(),
  ogImage: mediaSchema.nullable().optional(),
});

export const categorySchema = z.object({
  documentId: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  sortOrder: z.number().nullable().optional(),
  heroImage: mediaSchema.nullable().optional(),
});

export const manufacturerSchema = z.object({
  documentId: z.string(),
  name: z.string(),
  slug: z.string(),
  country: z.string().nullable().optional(),
  foundedYear: z.number().nullable().optional(),
  website: z.string().nullable().optional(),
  logo: mediaSchema.nullable().optional(),
});

export const productSchema = z.object({
  documentId: z.string(),
  name: z.string(),
  slug: z.string(),
  tagline: z.string().nullable().optional(),
  specSummary: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  priceUsd: z.number(),
  priceType: z.enum(['fixed', 'from', 'onRequest']).default('from'),
  priceAsOf: z.string().nullable().optional(),
  priceNote: z.string().nullable().optional(),
  estimated: z.boolean().default(false),
  condition: z.enum(['new', 'used', 'refurbished']).default('new'),
  year: z.number().nullable().optional(),
  location: z.string().nullable().optional(),
  stock: z.number().default(1),
  availability: z.enum(['available', 'reserved', 'sold']).default('available'),
  featured: z.boolean().default(false),
  images: z.array(mediaSchema).nullable().optional().transform((v) => v ?? []),
  imageCredit: z.string().nullable().optional(),
  specSheet: mediaSchema.nullable().optional(),
  specs: z.array(specRowSchema).nullable().optional().transform((v) => v ?? []),
  seo: seoSchema.nullable().optional(),
  category: categorySchema.nullable().optional(),
  manufacturer: manufacturerSchema.nullable().optional(),
});

export const paginationMetaSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  pageCount: z.number(),
  total: z.number(),
});

export const navLinkSchema = z.object({
  id: z.number().optional(),
  label: z.string(),
  href: z.string(),
  isExternal: z.boolean().default(false),
});

export const currencyRateSchema = z.object({
  id: z.number().optional(),
  code: z.enum(['USD', 'INR', 'EUR']),
  symbol: z.string(),
  rateFromUsd: z.number(),
});

export const globalSchema = z.object({
  siteName: z.string().default('HaathiShop'),
  tagline: z.string().nullable().optional(),
  footerDisclaimer: z.string().nullable().optional(),
  navLinks: z.array(navLinkSchema).nullable().optional().transform((v) => v ?? []),
  footerLinks: z.array(navLinkSchema).nullable().optional().transform((v) => v ?? []),
  currencyRates: z.array(currencyRateSchema).nullable().optional().transform((v) => v ?? []),
  defaultSeo: seoSchema.nullable().optional(),
});

export const homepageSectionSchema = z.discriminatedUnion('__component', [
  z.object({
    __component: z.literal('blocks.hero'),
    id: z.number().optional(),
    eyebrow: z.string().nullable().optional(),
    headline: z.string(),
    subheadline: z.string().nullable().optional(),
    primaryCtaLabel: z.string().nullable().optional(),
    primaryCtaHref: z.string().nullable().optional(),
    secondaryCtaLabel: z.string().nullable().optional(),
    secondaryCtaHref: z.string().nullable().optional(),
    backgroundImage: mediaSchema.nullable().optional(),
  }),
  z.object({
    __component: z.literal('blocks.category-grid'),
    id: z.number().optional(),
    heading: z.string(),
    subheading: z.string().nullable().optional(),
    maxItems: z.number().nullable().optional(),
  }),
  z.object({
    __component: z.literal('blocks.product-carousel'),
    id: z.number().optional(),
    heading: z.string(),
    subheading: z.string().nullable().optional(),
    onlyFeatured: z.boolean().nullable().optional(),
  }),
  z.object({
    __component: z.literal('blocks.stats'),
    id: z.number().optional(),
    heading: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          id: z.number().optional(),
          value: z.string(),
          label: z.string(),
          detail: z.string().nullable().optional(),
        }),
      )
      .nullable()
      .optional()
      .transform((v) => v ?? []),
  }),
  z.object({
    __component: z.literal('blocks.cta'),
    id: z.number().optional(),
    heading: z.string(),
    body: z.string().nullable().optional(),
    buttonLabel: z.string(),
    buttonHref: z.string(),
  }),
]);

export const homepageSchema = z.object({
  title: z.string(),
  sections: z.array(homepageSectionSchema).nullable().optional().transform((v) => v ?? []),
  seo: seoSchema.nullable().optional(),
});

export const orderItemSchema = z.object({
  productDocumentId: z.string(),
  name: z.string(),
  slug: z.string(),
  qty: z.number(),
  unitPriceUsd: z.number(),
  depositUsd: z.number(),
});

export const orderSchema = z.object({
  documentId: z.string(),
  orderNumber: z.string(),
  customerEmail: z.string().nullable().optional(),
  items: z.array(orderItemSchema).nullable().optional().transform((v) => v ?? []),
  depositUsd: z.number(),
  totalListedUsd: z.number(),
  status: z.enum(['pending', 'paid', 'refund_due', 'cancelled']),
  createdAt: z.string().nullable().optional(),
});

export const userProfileSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  company: z.string().default(''),
  phone: z.string().default(''),
  savedProducts: z
    .array(
      z.object({
        documentId: z.string(),
        name: z.string(),
        slug: z.string(),
        priceUsd: z.number(),
        availability: z.string(),
        category: z.object({ name: z.string(), slug: z.string() }).nullable().optional(),
        manufacturer: z.object({ name: z.string() }).nullable().optional(),
        images: z.array(mediaSchema).nullable().optional().transform((v) => v ?? []),
      }),
    )
    .default([]),
});

export function listResponseSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    data: z.array(itemSchema),
    meta: z
      .object({
        pagination: paginationMetaSchema.optional(),
      })
      .optional(),
  });
}

export function singleResponseSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    data: itemSchema.nullable(),
  });
}
