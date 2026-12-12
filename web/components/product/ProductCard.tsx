'use client';

import { Check, Scale } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PriceDisplay } from '@/components/layout/PriceDisplay';
import { Badge, Card, CardContent } from '@/components/ui';
import { mediaUrl } from '@/lib/strapi/client';
import { useShopStore } from '@/lib/store';
import type { CurrencyRate, Product } from '@/lib/strapi/types';

export function ProductCard({
  product,
  rates,
}: {
  product: Product;
  rates?: readonly CurrencyRate[];
}) {
  const compareSlugs = useShopStore((s) => s.compareSlugs);
  const toggleCompare = useShopStore((s) => s.toggleCompare);
  const isCompared = compareSlugs.includes(product.slug);

  const primaryImage = product.images[0];
  const imgSrc = mediaUrl(primaryImage?.formats?.medium?.url ?? primaryImage?.url);

  const availabilityBadge =
    product.availability === 'reserved'
      ? { variant: 'reserved' as const, label: 'Reserved' }
      : product.availability === 'sold'
        ? { variant: 'sold' as const, label: 'Sold' }
        : { variant: 'available' as const, label: 'Available' };

  return (
    <Card className="group flex h-full flex-col overflow-hidden">
      <Link href={`/product/${product.slug}`} className="relative block aspect-16/10 w-full overflow-hidden bg-slate-100">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={primaryImage?.alternativeText || product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-103"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-slate-200 text-xs font-semibold text-slate-500">
            No asset image
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant={availabilityBadge.variant}>{availabilityBadge.label}</Badge>
          {product.condition === 'used' && <Badge variant="neutral">Pre-owned</Badge>}
        </div>
      </Link>

      <CardContent className="flex flex-1 flex-col">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span>{product.category?.name ?? 'Equipment'}</span>
          {product.year && <span className="font-mono">{product.year}</span>}
        </div>

        <Link href={`/product/${product.slug}`} className="group-hover:text-[#c8102e]">
          <h3 className="text-lg font-bold tracking-tight text-[#0f233d]">{product.name}</h3>
        </Link>

        {product.manufacturer && (
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {product.manufacturer.name}
            {product.location ? ` · ${product.location}` : ''}
          </p>
        )}

        <p className="mt-2.5 line-clamp-2 text-sm text-slate-600">
          {product.specSummary || product.tagline}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <PriceDisplay
                  amountUsd={product.priceUsd}
                  rates={rates}
                  className="font-mono text-xl font-extrabold text-[#c8102e]"
                />
                {product.estimated && <Badge variant="estimate">est.</Badge>}
              </div>
              <p className="text-[11px] text-slate-500">
                {product.priceType === 'onRequest'
                  ? 'Indicative / quote on request'
                  : product.priceType === 'from'
                    ? 'Indicative starting price'
                    : 'Indicative listed price'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleCompare(product.slug)}
              aria-pressed={isCompared}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isCompared
                  ? 'border-[#0f233d] bg-[#0f233d] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#0f233d]'
              }`}
            >
              {isCompared ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
              <span>{isCompared ? 'Queued' : 'Compare'}</span>
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
