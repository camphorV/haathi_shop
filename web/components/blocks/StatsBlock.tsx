import type { StatsSection } from '@/lib/strapi/types';

export function StatsBlock({ section }: { section: StatsSection }) {
  if (section.items.length === 0) return null;

  return (
    <section aria-label={section.heading || 'Key metrics'} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      {section.heading && (
        <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">
          {section.heading}
        </h2>
      )}
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {section.items.map((item, idx) => (
          <div key={`${item.label}-${idx}`} className="border-l-2 border-[#c8102e] pl-4">
            <div className="font-mono text-2xl font-extrabold text-[#0f233d] sm:text-3xl">
              {item.value}
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-800">{item.label}</div>
            {item.detail && <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
