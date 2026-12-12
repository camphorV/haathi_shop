'use client';

import Link from 'next/link';
import { Scale, X } from 'lucide-react';
import { useShopStore } from '@/lib/store';

export function CompareFloatingBar() {
  const compareSlugs = useShopStore((s) => s.compareSlugs);
  const removeCompare = useShopStore((s) => s.removeCompare);
  const clearCompare = useShopStore((s) => s.clearCompare);

  if (compareSlugs.length === 0) return null;

  return (
    <aside
      aria-label="Compare queue"
      className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0f233d]/20 bg-[#0f233d] px-4 py-3 text-white shadow-2xl"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Scale className="h-4 w-4 text-[#ff6b81]" />
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Compare ({compareSlugs.length}/3):
        </span>
        {compareSlugs.map((slug) => (
          <span
            key={slug}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium"
          >
            {slug}
            <button
              type="button"
              onClick={() => removeCompare(slug)}
              aria-label={`Remove ${slug} from comparison`}
              className="cursor-pointer rounded-full p-0.5 hover:bg-white/20"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={clearCompare}
          className="cursor-pointer px-2 py-1 text-xs text-slate-300 hover:text-white"
        >
          Clear
        </button>
        <Link
          href={`/compare?slugs=${encodeURIComponent(compareSlugs.join(','))}`}
          className="rounded-lg bg-[#c8102e] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#a60d26]"
        >
          Open matrix
        </Link>
      </div>
    </aside>
  );
}
