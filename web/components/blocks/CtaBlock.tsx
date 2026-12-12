import Link from 'next/link';
import { buttonClasses } from '@/components/ui';
import type { CtaSection } from '@/lib/strapi/types';

export function CtaBlock({ section }: { section: CtaSection }) {
  return (
    <section className="rounded-3xl border border-[#c8102e]/20 bg-[#fff1f2] p-8 sm:p-10">
      <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0f233d]">
            {section.heading}
          </h2>
          {section.body && <p className="mt-2 text-sm leading-relaxed text-slate-700">{section.body}</p>}
        </div>
        <Link href={section.buttonHref} className={buttonClasses('primary', 'lg')}>
          {section.buttonLabel}
        </Link>
      </div>
    </section>
  );
}
