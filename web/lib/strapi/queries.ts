import { cacheLife, cacheTag } from 'next/cache';
import {
  StrapiUnavailableError,
  strapiFetch,
} from './client';
import {
  categorySchema,
  globalSchema,
  homepageSchema,
  listResponseSchema,
  manufacturerSchema,
  productSchema,
  singleResponseSchema,
} from './schemas';
import type {
  Category,
  GlobalConfig,
  HomepageData,
  Manufacturer,
  PaginationMeta,
  Product,
} from './types';

const DEFAULT_GLOBAL: GlobalConfig = {
  siteName: 'HaathiShop',
  tagline: 'Industrial Aviation, Marine & Heavy Machinery Procurement',
  footerDisclaimer:
    'Demo storefront, not real listings. Indicative market prices. Request a binding quote prior to procurement.',
  navLinks: [
    { label: 'Catalogue', href: '/search', isExternal: false },
    { label: 'Compare', href: '/compare', isExternal: false },
    { label: 'Cart', href: '/cart', isExternal: false },
    { label: 'Account', href: '/account', isExternal: false },
  ],
  footerLinks: [
    { label: 'Planes', href: '/category/planes', isExternal: false },
    { label: 'Helicopters', href: '/category/helicopters', isExternal: false },
    { label: 'Cranes', href: '/category/cranes', isExternal: false },
    { label: 'Submersibles', href: '/category/submersibles', isExternal: false },
  ],
  currencyRates: [
    { code: 'USD', symbol: '$', rateFromUsd: 1 },
    { code: 'INR', symbol: '₹', rateFromUsd: 85.5 },
    { code: 'EUR', symbol: '€', rateFromUsd: 0.92 },
  ],
};

const DEFAULT_HOMEPAGE: HomepageData = {
  title: 'HaathiShop Heavy Equipment Storefront',
  sections: [
    {
      __component: 'blocks.hero',
      eyebrow: 'DIRECT ASSET PROCUREMENT & RESERVATION',
      headline: 'Aircraft, cranes, submersibles, and ships, priced transparently.',
      subheadline:
        'Browse 17 verified equipment listings across 8 divisions, compare specifications side-by-side, and lock availability with a capped Stripe reservation deposit.',
      primaryCtaLabel: 'Explore full fleet',
      primaryCtaHref: '/search',
      secondaryCtaLabel: 'Compare assets',
      secondaryCtaHref: '/compare',
    },
  ],
};

export async function getGlobalConfig(): Promise<GlobalConfig> {
  'use cache';
  cacheLife('hours');
  cacheTag('global');
  try {
    const res = await strapiFetch({
      path: '/global',
      query: {
        populate: ['navLinks', 'footerLinks', 'currencyRates', 'defaultSeo', 'defaultSeo.ogImage'],
      },
      schema: singleResponseSchema(globalSchema),
    });
    return res.data ?? DEFAULT_GLOBAL;
  } catch (err) {
    if (err instanceof StrapiUnavailableError) return DEFAULT_GLOBAL;
    throw err;
  }
}

export async function getHomepage(): Promise<HomepageData> {
  'use cache';
  cacheLife('hours');
  cacheTag('homepage');
  try {
    const res = await strapiFetch({
      path: '/homepage',
      query: {
        populate: {
          sections: {
            on: {
              'blocks.hero': { populate: ['backgroundImage'] },
              'blocks.category-grid': { populate: '*' },
              'blocks.product-carousel': { populate: '*' },
              'blocks.stats': { populate: ['items'] },
              'blocks.cta': { populate: '*' },
            },
          },
          seo: { populate: ['ogImage'] },
        },
      },
      schema: singleResponseSchema(homepageSchema),
    });
    return res.data ?? DEFAULT_HOMEPAGE;
  } catch (err) {
    if (err instanceof StrapiUnavailableError) return DEFAULT_HOMEPAGE;
    throw err;
  }
}

export async function getCategories(): Promise<Category[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('categories');
  try {
    const res = await strapiFetch({
      path: '/categories',
      query: {
        sort: ['sortOrder:asc', 'name:asc'],
        populate: ['heroImage'],
        pagination: { pageSize: 50 },
      },
      schema: listResponseSchema(categorySchema),
    });
    return res.data;
  } catch (err) {
    if (err instanceof StrapiUnavailableError) return [];
    throw err;
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  'use cache';
  cacheLife('hours');
  cacheTag('categories', `category:${slug}`);
  try {
    const res = await strapiFetch({
      path: '/categories',
      query: {
        filters: { slug: { $eq: slug } },
        populate: ['heroImage'],
      },
      schema: listResponseSchema(categorySchema),
    });
    return res.data[0] ?? null;
  } catch (err) {
    if (err instanceof StrapiUnavailableError) return null;
    throw err;
  }
}

export async function getManufacturers(): Promise<Manufacturer[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('manufacturers');
  try {
    const res = await strapiFetch({
      path: '/manufacturers',
      query: {
        sort: ['name:asc'],
        pagination: { pageSize: 50 },
      },
      schema: listResponseSchema(manufacturerSchema),
    });
    return res.data;
  } catch (err) {
    if (err instanceof StrapiUnavailableError) return [];
    throw err;
  }
}

export interface ProductFilterParams {
  q?: string;
  category?: string;
  manufacturer?: string;
  condition?: string;
  availability?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'priceAsc' | 'priceDesc' | 'yearDesc' | 'nameAsc';
  featuredOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export async function getProducts(params: ProductFilterParams = {}): Promise<{
  items: Product[];
  pagination: PaginationMeta;
}> {
  'use cache';
  cacheLife('hours');
  cacheTag('products');

  const filters: Record<string, unknown> = {};
  if (params.q) {
    filters.$or = [
      { name: { $containsi: params.q } },
      { tagline: { $containsi: params.q } },
      { specSummary: { $containsi: params.q } },
      { location: { $containsi: params.q } },
    ];
  }
  if (params.category) filters.category = { slug: { $eq: params.category } };
  if (params.manufacturer) filters.manufacturer = { slug: { $eq: params.manufacturer } };
  if (params.condition) filters.condition = { $eq: params.condition };
  if (params.availability) filters.availability = { $eq: params.availability };
  if (params.featuredOnly) filters.featured = { $eq: true };

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (params.minPrice !== undefined) priceRange.$gte = params.minPrice;
    if (params.maxPrice !== undefined) priceRange.$lte = params.maxPrice;
    filters.priceUsd = priceRange;
  }

  const sortMap: Record<NonNullable<ProductFilterParams['sort']>, string> = {
    priceAsc: 'priceUsd:asc',
    priceDesc: 'priceUsd:desc',
    yearDesc: 'year:desc',
    nameAsc: 'name:asc',
  };

  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 12));

  try {
    const res = await strapiFetch({
      path: '/products',
      query: {
        filters,
        sort: [sortMap[params.sort ?? 'priceAsc']],
        populate: ['category', 'manufacturer', 'images', 'specs', 'seo'],
        pagination: { page, pageSize },
      },
      schema: listResponseSchema(productSchema),
    });
    return {
      items: res.data,
      pagination: res.meta?.pagination ?? {
        page,
        pageSize,
        pageCount: 1,
        total: res.data.length,
      },
    };
  } catch (err) {
    if (err instanceof StrapiUnavailableError) {
      return { items: [], pagination: { page, pageSize, pageCount: 1, total: 0 } };
    }
    throw err;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  'use cache';
  cacheLife('hours');
  cacheTag('products', `product:${slug}`);
  try {
    const res = await strapiFetch({
      path: '/products',
      query: {
        filters: { slug: { $eq: slug } },
        populate: ['category', 'manufacturer', 'images', 'specs', 'seo', 'seo.ogImage', 'specSheet'],
      },
      schema: listResponseSchema(productSchema),
    });
    return res.data[0] ?? null;
  } catch (err) {
    if (err instanceof StrapiUnavailableError) return null;
    throw err;
  }
}

export async function getDraftProductBySlug(slug: string): Promise<Product | null> {
  const secret = process.env.DRAFT_SECRET ?? 'haathishop-dev-draft-secret';
  try {
    const res = await strapiFetch({
      path: `/products/preview/${encodeURIComponent(slug)}`,
      headers: { 'x-draft-secret': secret },
      schema: singleResponseSchema(productSchema),
      cache: 'no-store',
    });
    return res.data;
  } catch {
    return null;
  }
}

export async function getProductsBySlugs(slugs: readonly string[]): Promise<Product[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('products');
  if (slugs.length === 0) return [];
  try {
    const res = await strapiFetch({
      path: '/products',
      query: {
        filters: { slug: { $in: [...slugs] } },
        populate: ['category', 'manufacturer', 'images', 'specs'],
        pagination: { pageSize: 50 },
      },
      schema: listResponseSchema(productSchema),
    });
    return res.data;
  } catch (err) {
    if (err instanceof StrapiUnavailableError) return [];
    throw err;
  }
}
