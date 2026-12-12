'use client';

import { Scale, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { PriceDisplay } from '@/components/layout/PriceDisplay';
import { Badge, Button } from '@/components/ui';
import { depositUsd } from '@/lib/currency';
import { useShopStore } from '@/lib/store';
import { mediaUrl } from '@/lib/strapi/client';
import type { CurrencyRate, Product } from '@/lib/strapi/types';

export function CompareClient({
  allProducts,
  rates,
  initialSlugs,
}: {
  allProducts: readonly Product[];
  rates: readonly CurrencyRate[];
  initialSlugs: readonly string[];
}) {
  const router = useRouter();
  const compareSlugs = useShopStore((s) => s.compareSlugs);
  const toggleCompare = useShopStore((s) => s.toggleCompare);
  const removeCompare = useShopStore((s) => s.removeCompare);
  const clearCompare = useShopStore((s) => s.clearCompare);

  const activeSlugs = initialSlugs.length > 0 ? [...initialSlugs] : compareSlugs;
  const selected = activeSlugs
    .map((slug) => allProducts.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 3);

  useEffect(() => {
    if (initialSlugs.length === 0 && compareSlugs.length > 0) {
      router.replace(`/compare?slugs=${encodeURIComponent(compareSlugs.join(','))}`);
    }
  }, [compareSlugs, initialSlugs.length, router]);

  const specLabels = Array.from(
    new Set(selected.flatMap((product) => product.specs.map((row) => row.label))),
  );

  const handleQuickAdd = (slug: string) => {
    if (!slug) return;
    const next = [...new Set([...activeSlugs, slug])].slice(0, 3);
    if (!compareSlugs.includes(slug)) toggleCompare(slug);
    router.push(`/compare?slugs=${encodeURIComponent(next.join(','))}`);
  };

  const handleRemove = (slug: string) => {
    removeCompare(slug);
    const next = activeSlugs.filter((item) => item !== slug);
    router.push(next.length ? `/compare?slugs=${encodeURIComponent(next.join(','))}` : '/compare');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0f233d]">
            Side-by-Side Spec Matrix
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare up to three heavy assets on indicative pricing, capped deposit requirements, and technical specifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Add asset to compare"
            defaultValue=""
            onChange={(e) => {
              handleQuickAdd(e.target.value);
              e.target.value = '';
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="" disabled>
              + Add equipment to compare...
            </option>
            {allProducts
              .filter((p) => !activeSlugs.includes(p.slug))
              .map((p) => (
                <option key={p.documentId} value={p.slug}>
                  {p.name}
                </option>
              ))}
          </select>
          {selected.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                clearCompare();
                router.push('/compare');
              }}
            >
              Clear matrix
            </Button>
          )}
        </div>
      </div>

      {selected.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Scale className="mx-auto h-8 w-8 text-slate-400" />
          <h2 className="mt-3 text-lg font-bold text-[#0f233d]">No assets queued for comparison</h2>
          <p className="mt-1 text-sm text-slate-600">
            Choose an asset from the dropdown above or click Compare on any catalogue card.
          </p>
          <Link href="/search" className="mt-4 inline-block text-sm font-semibold text-[#c8102e] underline">
            Browse catalogue &rarr;
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 align-top">
                <th className="w-48 p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Attribute
                </th>
                {selected.map((item) => {
                  const img = mediaUrl(item.images[0]?.formats?.small?.url ?? item.images[0]?.url);
                  return (
                    <th key={item.documentId} className="min-w-56 p-4 align-top">
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.slug}`}
                            className="text-base font-extrabold text-[#0f233d] hover:text-[#c8102e]"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemove(item.slug)}
                            aria-label={`Remove ${item.name}`}
                            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="relative aspect-16/9 w-full overflow-hidden rounded-lg bg-slate-100">
                          {img && (
                            <Image
                              src={img}
                              alt={item.name}
                              fill
                              sizes="240px"
                              className="object-cover"
                            />
                          )}
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <th className="p-4 font-semibold text-slate-600">Indicative Price</th>
                {selected.map((item) => (
                  <td key={item.documentId} className="p-4 font-mono text-base font-bold text-[#c8102e]">
                    <PriceDisplay amountUsd={item.priceUsd} rates={rates} />
                    {item.estimated && <span className="ml-1.5 text-xs font-sans text-slate-500">(est.)</span>}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="p-4 font-semibold text-slate-600">5% Deposit (capped $25k)</th>
                {selected.map((item) => (
                  <td key={item.documentId} className="p-4 font-mono font-semibold text-[#0f233d]">
                    <PriceDisplay amountUsd={depositUsd(item.priceUsd)} rates={rates} />
                  </td>
                ))}
              </tr>
              <tr>
                <th className="p-4 font-semibold text-slate-600">Division & Builder</th>
                {selected.map((item) => (
                  <td key={item.documentId} className="p-4 text-slate-700">
                    {item.category?.name ?? 'N/A'} · {item.manufacturer?.name ?? 'N/A'}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="p-4 font-semibold text-slate-600">Condition / Year</th>
                {selected.map((item) => (
                  <td key={item.documentId} className="p-4 text-slate-700">
                    {item.condition.toUpperCase()} {item.year ? `(${item.year})` : ''}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="p-4 font-semibold text-slate-600">Availability</th>
                {selected.map((item) => (
                  <td key={item.documentId} className="p-4">
                    <Badge
                      variant={
                        item.availability === 'reserved'
                          ? 'reserved'
                          : item.availability === 'sold'
                            ? 'sold'
                            : 'available'
                      }
                    >
                      {item.availability}
                    </Badge>
                  </td>
                ))}
              </tr>
              {specLabels.map((label) => (
                <tr key={label}>
                  <th className="p-4 font-medium text-slate-600">{label}</th>
                  {selected.map((item) => {
                    const match = item.specs.find((row) => row.label === label);
                    return (
                      <td key={item.documentId} className="p-4 font-mono text-xs text-[#0f233d]">
                        {match ? `${match.value}${match.unit ? ` ${match.unit}` : ''}` : 'N/A'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
