import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CatalogExplorer } from '@/components/product/CatalogExplorer';
import { ProductCard } from '@/components/product/ProductCard';
import { Pagination, ProductGridSkeleton } from '@/components/ui';
import {
  getCategories,
  getCategoryBySlug,
  getGlobalConfig,
  getManufacturers,
  getProducts,
} from '@/lib/strapi/queries';

export async function generateStaticParams() {
  const categories = await getCategories();
  if (categories.length === 0) {
    return [{ slug: 'planes' }];
  }
  return categories.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: 'Division Not Found' };
  }
  return {
    title: category.name,
    description:
      category.description ||
      `Browse heavy-industry ${category.name} inventory, technical specifications, and deposit terms.`,
  };
}

async function CategoryContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const manufacturer = typeof sp.manufacturer === 'string' ? sp.manufacturer : '';
  const condition = typeof sp.condition === 'string' ? sp.condition : '';
  const sortParam = typeof sp.sort === 'string' ? sp.sort : 'priceAsc';
  const sort = (['priceAsc', 'priceDesc', 'yearDesc', 'nameAsc'].includes(sortParam)
    ? sortParam
    : 'priceAsc') as 'priceAsc' | 'priceDesc' | 'yearDesc' | 'nameAsc';
  const page = Math.max(1, Number(typeof sp.page === 'string' ? sp.page : '1') || 1);

  const [category, categories, manufacturers, globalConfig, productsResult] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getManufacturers(),
    getGlobalConfig(),
    getProducts({
      category: slug,
      q: q || undefined,
      manufacturer: manufacturer || undefined,
      condition: condition || undefined,
      sort,
      page,
      pageSize: 9,
    }),
  ]);

  if (!category) {
    notFound();
  }

  const buildPageHref = (targetPage: number) => {
    const query = new URLSearchParams();
    if (q) query.set('q', q);
    if (manufacturer) query.set('manufacturer', manufacturer);
    if (condition) query.set('condition', condition);
    if (sort) query.set('sort', sort);
    query.set('page', String(targetPage));
    return `/category/${slug}?${query.toString()}`;
  };

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-[#c8102e]">
          Home
        </Link>
        {' / '}
        <span className="text-[#0f233d]">{category.name}</span>
      </nav>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0f233d] sm:text-4xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            {category.description}
          </p>
        )}
      </div>

      <CatalogExplorer
        actionPath={`/category/${slug}`}
        categories={categories}
        manufacturers={manufacturers}
        current={{ q, manufacturer, condition, sort }}
        hideCategorySelect
      />

      {productsResult.items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No {category.name.toLowerCase()} matched those filters.
          </p>
          <Link
            href={`/category/${slug}`}
            className="mt-3 inline-block text-sm font-semibold text-[#c8102e] underline"
          >
            Clear category filters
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

export default function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ProductGridSkeleton count={6} />}>
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
