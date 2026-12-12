import Link from 'next/link';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui';
import type { Category, Manufacturer } from '@/lib/strapi/types';

export function CatalogExplorer({
  actionPath,
  categories,
  manufacturers,
  current,
  hideCategorySelect = false,
}: {
  actionPath: string;
  categories: readonly Category[];
  manufacturers: readonly Manufacturer[];
  current: {
    q?: string;
    category?: string;
    manufacturer?: string;
    condition?: string;
    availability?: string;
    sort?: string;
  };
  hideCategorySelect?: boolean;
}) {
  return (
    <form
      action={actionPath}
      method="GET"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
    >
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-4">
          <label htmlFor="filter-q" className="sr-only">
            Search assets
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <input
              id="filter-q"
              name="q"
              defaultValue={current.q ?? ''}
              placeholder="Search e.g. Triton, Pilatus, Liebherr..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f233d] focus:outline-none"
            />
          </div>
        </div>

        {!hideCategorySelect && (
          <div className="md:col-span-2">
            <label htmlFor="filter-category" className="sr-only">
              Category
            </label>
            <select
              id="filter-category"
              name="category"
              defaultValue={current.category ?? ''}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#0f233d] focus:outline-none"
            >
              <option value="">All divisions</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={hideCategorySelect ? 'md:col-span-3' : 'md:col-span-2'}>
          <label htmlFor="filter-manufacturer" className="sr-only">
            Manufacturer
          </label>
          <select
            id="filter-manufacturer"
            name="manufacturer"
            defaultValue={current.manufacturer ?? ''}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#0f233d] focus:outline-none"
          >
            <option value="">All builders</option>
            {manufacturers.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div className={hideCategorySelect ? 'md:col-span-2' : 'md:col-span-2'}>
          <label htmlFor="filter-condition" className="sr-only">
            Condition
          </label>
          <select
            id="filter-condition"
            name="condition"
            defaultValue={current.condition ?? ''}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#0f233d] focus:outline-none"
          >
            <option value="">Any condition</option>
            <option value="new">New build</option>
            <option value="used">Pre-owned</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-sort" className="sr-only">
            Sort order
          </label>
          <select
            id="filter-sort"
            name="sort"
            defaultValue={current.sort ?? 'priceAsc'}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#0f233d] focus:outline-none"
          >
            <option value="priceAsc">Price: Low to High</option>
            <option value="priceDesc">Price: High to Low</option>
            <option value="yearDesc">Year: Newest first</option>
            <option value="nameAsc">Name: A to Z</option>
          </select>
        </div>

        <div className={`flex items-center gap-2 ${hideCategorySelect ? 'md:col-span-1' : 'md:col-span-12 md:justify-end'}`}>
          <Button type="submit" variant="primary" size="md" className="w-full md:w-auto">
            Apply
          </Button>
          {(current.q || current.category || current.manufacturer || current.condition || current.availability) && (
            <Link
              href={actionPath}
              className="text-xs font-semibold text-slate-600 underline hover:text-[#c8102e]"
            >
              Reset
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
