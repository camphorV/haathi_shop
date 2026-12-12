import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buttonClasses } from '@/components/ui';
import { mediaUrl } from '@/lib/strapi/client';
import type { HeroSection } from '@/lib/strapi/types';

export function HeroBlock({ section }: { section: HeroSection }) {
  const bgUrl = mediaUrl(section.backgroundImage?.url);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-[#0f233d] text-white shadow-xl">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="relative z-10 p-8 sm:p-12 lg:col-span-7">
          {section.eyebrow && (
            <p className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-widest text-[#ff8fa0]">
              {section.eyebrow}
            </p>
          )}
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
            {section.headline}
          </h1>
          {section.subheadline && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
              {section.subheadline}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {section.primaryCtaLabel && section.primaryCtaHref && (
              <Link
                href={section.primaryCtaHref}
                className={buttonClasses('primary', 'lg')}
              >
                {section.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            {section.secondaryCtaLabel && section.secondaryCtaHref && (
              <Link
                href={section.secondaryCtaHref}
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white hover:bg-white/20"
              >
                {section.secondaryCtaLabel}
              </Link>
            )}
          </div>
        </div>

        <div className="relative min-h-64 self-stretch bg-slate-900 lg:col-span-5">
          {bgUrl ? (
            <Image
              src={bgUrl}
              alt={section.backgroundImage?.alternativeText || 'HaathiShop flagship fleet asset'}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#0f233d] to-[#c8102e]/30 p-8 text-center text-sm text-slate-300">
              Strapi-backed heavy asset photography
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0f233d] via-[#0f233d]/30 to-transparent lg:block hidden" />
        </div>
      </div>
    </section>
  );
}
