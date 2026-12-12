import type { SpecRow } from '@/lib/strapi/types';

export function SpecTable({ specs }: { specs: readonly SpecRow[] }) {
  if (specs.length === 0) {
    return <p className="text-sm text-slate-600">Detailed engineering rows are pending CMS entry.</p>;
  }

  const grouped = specs.reduce<Record<string, SpecRow[]>>((acc, row) => {
    const group = row.group || 'General';
    const list = acc[group] ?? [];
    list.push(row);
    acc[group] = list;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([group, rows]) => (
        <div key={group} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0f233d]">
            {group}
          </div>
          <dl className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <div
                key={`${row.label}-${idx}`}
                className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-2 sm:gap-4"
              >
                <dt className="text-sm font-medium text-slate-600">{row.label}</dt>
                <dd className="font-mono text-sm font-semibold text-[#0f233d] sm:text-right">
                  {row.value}
                  {row.unit ? ` ${row.unit}` : ''}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
