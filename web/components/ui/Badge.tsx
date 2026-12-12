import type { ReactNode } from 'react';

export type BadgeVariant = 'available' | 'reserved' | 'sold' | 'estimate' | 'brand' | 'neutral';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  available: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  reserved: 'bg-amber-50 text-amber-900 border-amber-300',
  sold: 'bg-slate-200 text-slate-700 border-slate-300',
  estimate: 'bg-sky-50 text-sky-900 border-sky-200',
  brand: 'bg-[#fff1f2] text-[#c8102e] border-[#f6c4cc]',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function Badge({
  variant = 'neutral',
  children,
  className = '',
}: {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
