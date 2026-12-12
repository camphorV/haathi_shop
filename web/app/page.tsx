import Link from 'next/link';
import { Suspense } from 'react';
import { DynamicZone } from '@/components/blocks/DynamicZone';
import { CatalogExplorer } from '@/components/product/CatalogExplorer';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui';
import {
  getCategories,
  getGlobalConfig,
  getHomepage,
  getManufacturers,
  getProducts,
} from '@/lib/strapi/queries';

async function HomeInventory({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const category = typeof sp.category === 'string' ? sp.category : '';
  const manufacturer = typeof sp.manufacturer === 'string' ? sp.manufacturer : '';
  const condition = typeof sp.condition === 'string' ? sp.condition : '';
  const sortParam = typeof sp.sort === 'string' ? sp.sort : 'priceAsc';
  const sort = (['priceAsc', 'priceDesc', 'yearDesc', 'nameAsc'].includes(sortParam)
    ? sortParam
    : 'priceAsc') as 'priceAsc' | 'priceDesc' | 'yearDesc' | 'nameAsc';

  const [categories, manufacturers, globalConfig, productsResult] = await Promise.all([
    getCategories(),
    getManufacturers(),
    getGlobalConfig(),
    getProducts({
      q: q || undefined,
      category: category || undefined,
      manufacturer: manufacturer || undefined,
      condition: condition || undefined,
      sort,
      pageSize: 50,
    }),
  ]);

  const hasActiveFilter = Boolean(q || category || manufacturer || condition || sort !== 'priceAsc');

  return (
    <section id="inventory" className="space-y-6 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0f233d]">
            Complete Equipment Catalogue
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Filter {productsResult.pagination.total} active heavy-equipment assets by division, builder, condition, or indicative price.
          </p>
        </div>
        <Link href="/search" className="text-sm font-semibold text-[#c8102e] hover:underline">
          Open full paginated directory &rarr;
        </Link>
      </div>

      <CatalogExplorer
        actionPath="/#inventory"
        categories={categories}
        manufacturers={manufacturers}
        current={{ q, category, manufacturer, condition, sort }}
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href="/#inventory"
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
            !category
              ? 'border-[#c8102e] bg-[#c8102e] text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-[#0f233d]'
          }`}
        >
          Everything ({productsResult.pagination.total})
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.documentId}
            href={`/?category=${encodeURIComponent(cat.slug)}#inventory`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              category === cat.slug
                ? 'border-[#c8102e] bg-[#c8102e] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0f233d]'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {productsResult.items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            {hasActiveFilter
              ? 'No equipment matched those filters.'
              : 'Catalogue unavailable. Start Strapi on port 1337 to load the seeded fleet.'}
          </p>
          {hasActiveFilter && (
            <Link href="/#inventory" className="mt-3 inline-block text-sm font-semibold text-[#c8102e] underline">
              Clear all filters
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {productsResult.items.map((product) => (
            <ProductCard
              key={product.documentId}
              product={product}
              rates={globalConfig.currencyRates}
            />
          ))}
        </div>
      )}
    </section>
  );
}

async function HomeDynamicSections() {
  const [homepage, categories, productsResult, globalConfig] = await Promise.all([
    getHomepage(),
    getCategories(),
    getProducts({ pageSize: 20 }),
    getGlobalConfig(),
  ]);

  return (
    <DynamicZone
      sections={homepage.sections}
      categories={categories}
      products={productsResult.items}
      rates={globalConfig.currencyRates}
    />
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="space-y-14">
      <Suspense fallback={<ProductGridSkeleton count={3} />}>
        <HomeDynamicSections />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton count={6} />}>
        <HomeInventory searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
