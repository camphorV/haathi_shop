import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { mediaUrl } from '@/lib/strapi/client';
import type { Category, CategoryGridSection } from '@/lib/strapi/types';

export function CategoryGridBlock({
  section,
  categories,
}: {
  section: CategoryGridSection;
  categories: readonly Category[];
}) {
  const limit = section.maxItems ?? 8;
  const visible = categories.slice(0, limit);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0f233d]">
            {section.heading}
          </h2>
          {section.subheading && (
            <p className="mt-1 max-w-2xl text-sm text-slate-600">{section.subheading}</p>
          )}
        </div>
        <Link href="/search" className="text-sm font-semibold text-[#c8102e] hover:underline">
          View all 17 listings &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((cat) => {
          const img = mediaUrl(cat.heroImage?.formats?.small?.url ?? cat.heroImage?.url);
          return (
            <Link
              key={cat.documentId}
              href={`/category/${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0f233d] hover:shadow-md"
            >
              <div className="relative aspect-16/9 w-full bg-slate-100">
                {img ? (
                  <Image
                    src={img}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-slate-200 text-xs text-slate-500">
                    {cat.name}
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#0f233d] group-hover:text-[#c8102e]">
                    {cat.name}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#c8102e]" />
                </div>
                {cat.description && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {cat.description}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
