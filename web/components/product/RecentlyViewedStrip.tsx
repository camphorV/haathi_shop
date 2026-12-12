'use client';

import Link from 'next/link';
import { useShopStore } from '@/lib/store';

export function RecentlyViewedStrip({ currentSlug }: { currentSlug?: string }) {
  const recentlyViewed = useShopStore((s) => s.recentlyViewed).filter(
    (slug) => slug !== currentSlug,
  );

  if (recentlyViewed.length === 0) return null;

  return (
    <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
        Recently inspected
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {recentlyViewed.map((slug) => (
          <Link
            key={slug}
            href={`/product/${slug}`}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f233d] hover:border-[#c8102e] hover:text-[#c8102e]"
          >
            {slug}
          </Link>
        ))}
      </div>
    </section>
  );
}
