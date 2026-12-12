import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PriceDisplay } from '@/components/layout/PriceDisplay';
import { ProductActions } from '@/components/product/ProductActions';
import { ProductGallery } from '@/components/product/ProductGallery';
import { QuoteForm } from '@/components/product/QuoteForm';
import { RecentlyViewedStrip } from '@/components/product/RecentlyViewedStrip';
import { SpecTable } from '@/components/product/SpecTable';
import { Accordion, Badge, ProductGridSkeleton, Tabs } from '@/components/ui';
import { getCurrentProfile } from '@/lib/auth';
import { mediaUrl } from '@/lib/strapi/client';
import {
  getDraftProductBySlug,
  getGlobalConfig,
  getProductBySlug,
  getProducts,
} from '@/lib/strapi/queries';

export async function generateStaticParams() {
  const result = await getProducts({ pageSize: 50 });
  if (result.items.length === 0) {
    return [{ slug: 'cessna-172s-skyhawk' }];
  }
  return result.items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: 'Asset Not Found' };
  }

  const image = mediaUrl(product.seo?.ogImage?.url ?? product.images[0]?.url);
  const title = product.seo?.metaTitle || product.name;
  const description =
    product.seo?.metaDescription ||
    `${product.specSummary || product.tagline || product.name}. Indicative $${product.priceUsd.toLocaleString('en-US')}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
  };
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();

  const [product, globalConfig, profile] = await Promise.all([
    isDraft ? getDraftProductBySlug(slug) : getProductBySlug(slug),
    getGlobalConfig(),
    getCurrentProfile(),
  ]);

  if (!product) {
    notFound();
  }

  const isSaved = Boolean(
    profile?.savedProducts.some((item) => item.documentId === product.documentId),
  );
  const primaryImage = mediaUrl(product.images[0]?.url);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.specSummary || product.tagline,
    ...(primaryImage ? { image: primaryImage } : {}),
    ...(product.manufacturer ? { brand: { '@type': 'Brand', name: product.manufacturer.name } } : {}),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      price: product.priceUsd,
      availability:
        product.availability === 'available'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {isDraft && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <span>
            <strong>Strapi Draft Preview Active</strong>: Viewing unpublished draft data directly from Strapi.
          </span>
          <a
            href={`/api/draft/disable?redirect=${encodeURIComponent(`/product/${slug}`)}`}
            className="rounded-md bg-amber-900 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-800"
          >
            Exit Preview
          </a>
        </div>
      )}

      <nav aria-label="Breadcrumb" className="mb-5 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-[#c8102e]">
          Home
        </Link>
        {product.category && (
          <>
            {' / '}
            <Link href={`/category/${product.category.slug}`} className="hover:text-[#c8102e]">
              {product.category.name}
            </Link>
          </>
        )}
        {' / '}
        <span className="text-[#0f233d]">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProductGallery
            images={product.images}
            productName={product.name}
            imageCredit={product.imageCredit}
          />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              {product.category && <Badge variant="brand">{product.category.name}</Badge>}
              <Badge
                variant={
                  product.availability === 'reserved'
                    ? 'reserved'
                    : product.availability === 'sold'
                      ? 'sold'
                      : 'available'
                }
              >
                {product.availability.toUpperCase()}
              </Badge>
              <Badge variant="neutral">{product.condition.toUpperCase()}</Badge>
              {product.estimated && <Badge variant="estimate">Estimated price</Badge>}
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f233d]">
              {product.name}
            </h1>
            {product.tagline && <p className="mt-1.5 text-sm text-slate-600">{product.tagline}</p>}

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Indicative Valuation {product.priceAsOf ? `(as of ${product.priceAsOf})` : ''}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <PriceDisplay
                  amountUsd={product.priceUsd}
                  rates={globalConfig.currencyRates}
                  className="font-mono text-3xl font-extrabold text-[#c8102e]"
                />
                {product.priceType === 'onRequest' && (
                  <span className="text-xs font-semibold text-slate-500">· Quote on request</span>
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {product.priceNote ||
                  'Indicative price. Request a binding quote prior to finalizing procurement.'}
              </p>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
              <div>
                <dt className="text-slate-500">Manufacturer</dt>
                <dd className="mt-0.5 font-semibold text-[#0f233d]">
                  {product.manufacturer?.name ?? 'OEM Verified'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Build Year</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#0f233d]">
                  {product.year ?? 'Current Spec'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Current Base / Delivery Location</dt>
                <dd className="mt-0.5 font-semibold text-[#0f233d]">
                  {product.location ?? 'Global Delivery'}
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <ProductActions
                product={product}
                initialSaved={isSaved}
                rates={globalConfig.currencyRates}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Tabs
            items={[
              {
                id: 'specs',
                label: 'Engineering Specifications',
                content: <SpecTable specs={product.specs} />,
              },
              {
                id: 'overview',
                label: 'Technical Brief',
                content: (
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700">
                    <p>{product.description || product.specSummary}</p>
                    {product.specSummary && (
                      <div className="rounded-lg bg-slate-50 p-3 font-mono text-xs text-[#0f233d]">
                        {product.specSummary}
                      </div>
                    )}
                  </div>
                ),
              },
              {
                id: 'logistics',
                label: 'Inspection & Escrow Terms',
                content: (
                  <Accordion
                    items={[
                      {
                        id: 'deposit',
                        title: 'Why does HaathiShop take a capped deposit instead of full payment?',
                        content:
                          'Multi-million-dollar aircraft, cranes, and marine hulls exceed card-network settlement caps and require pre-purchase logbook or dry-dock surveys. Placing a 5% deposit (capped at $25,000) locks the unit exclusively while formal escrow closes.',
                      },
                      {
                        id: 'survey',
                        title: 'How are pre-buy inspections & sea/flight trials arranged?',
                        content:
                          'Submit the quote & viewing enquiry form with your preferred survey firm or class society. Our broker desk schedules hangar, yard, or berth access within 48 hours.',
                      },
                      {
                        id: 'disclaimer',
                        title: 'Demo listing disclaimer',
                        content:
                          'HaathiShop is a portfolio storefront demonstrating Next.js App Router, strict TypeScript, and Strapi 5. Figures are indicative public references and do not represent live brokerage inventory.',
                      },
                    ]}
                  />
                ),
              },
            ]}
          />
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-xl font-extrabold text-[#0f233d]">Request a Binding Quote</h2>
            <p className="mt-1 mb-5 text-xs text-slate-600">
              Send your delivery port, configuration requirements, or inspection dates for{' '}
              <strong>{product.name}</strong>.
            </p>
            <QuoteForm productSlug={product.slug} productName={product.name} />
          </div>
        </div>
      </div>

      <RecentlyViewedStrip currentSlug={product.slug} />
    </div>
  );
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<ProductGridSkeleton count={2} />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
