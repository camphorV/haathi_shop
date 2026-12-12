import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CatalogExplorer } from '@/components/product/CatalogExplorer';
import { ProductCard } from '@/components/product/ProductCard';
import { Pagination, ProductGridSkeleton } from '@/components/ui';
import {
  getCategories,
  getGlobalConfig,
  getManufacturers,
  getProducts,
} from '@/lib/strapi/queries';

export const metadata: Metadata = {
  title: 'Search Equipment Catalogue',
  description:
    'Search and filter planes, helicopters, cranes, forklifts, earthmoving gear, submersibles, ships, and motor yachts.',
};

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const category = typeof sp.category === 'string' ? sp.category : '';
  const manufacturer = typeof sp.manufacturer === 'string' ? sp.manufacturer : '';
  const condition = typeof sp.condition === 'string' ? sp.condition : '';
  const availability = typeof sp.availability === 'string' ? sp.availability : '';
  const sortParam = typeof sp.sort === 'string' ? sp.sort : 'priceAsc';
  const sort = (['priceAsc', 'priceDesc', 'yearDesc', 'nameAsc'].includes(sortParam)
    ? sortParam
    : 'priceAsc') as 'priceAsc' | 'priceDesc' | 'yearDesc' | 'nameAsc';
  const page = Math.max(1, Number(typeof sp.page === 'string' ? sp.page : '1') || 1);

  const [categories, manufacturers, globalConfig, productsResult] = await Promise.all([
    getCategories(),
    getManufacturers(),
    getGlobalConfig(),
    getProducts({
      q: q || undefined,
      category: category || undefined,
      manufacturer: manufacturer || undefined,
      condition: condition || undefined,
      availability: availability || undefined,
      sort,
      page,
      pageSize: 9,
    }),
  ]);

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (manufacturer) params.set('manufacturer', manufacturer);
    if (condition) params.set('condition', condition);
    if (availability) params.set('availability', availability);
    if (sort) params.set('sort', sort);
    params.set('page', String(targetPage));
    return `/search?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0f233d]">
            Fleet Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {productsResult.items.length} of {productsResult.pagination.total} assets across all divisions.
          </p>
        </div>
      </div>

      <CatalogExplorer
        actionPath="/search"
        categories={categories}
        manufacturers={manufacturers}
        current={{ q, category, manufacturer, condition, availability, sort }}
      />

      {productsResult.items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">No assets matched your search criteria.</p>
          <Link href="/search" className="mt-3 inline-block text-sm font-semibold text-[#c8102e] underline">
            Reset all filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {productsResult.items.map((product) => (
              <ProductCard
                key={product.documentId}
                product={product}
                rates={globalConfig.currencyRates}
              />
            ))}
          </div>
          <Pagination
            currentPage={productsResult.pagination.page}
            pageCount={productsResult.pagination.pageCount}
            buildHref={buildPageHref}
          />
        </>
      )}
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ProductGridSkeleton count={6} />}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
