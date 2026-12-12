import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CompareClient } from '@/components/product/CompareClient';
import { ProductGridSkeleton } from '@/components/ui';
import { getGlobalConfig, getProducts } from '@/lib/strapi/queries';

export const metadata: Metadata = {
  title: 'Compare Equipment',
  description: 'Side-by-side comparison matrix for heavy machinery, aircraft, and marine assets.',
};

async function CompareContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawSlugs = typeof sp.slugs === 'string' ? sp.slugs : '';
  const initialSlugs = rawSlugs
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const [productsResult, globalConfig] = await Promise.all([
    getProducts({ pageSize: 50 }),
    getGlobalConfig(),
  ]);

  return (
    <CompareClient
      allProducts={productsResult.items}
      rates={globalConfig.currencyRates}
      initialSlugs={initialSlugs}
    />
  );
}

export default function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ProductGridSkeleton count={3} />}>
      <CompareContent searchParams={searchParams} />
    </Suspense>
  );
}
