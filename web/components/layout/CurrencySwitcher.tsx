'use client';

import { useShopStore } from '@/lib/store';
import type { CurrencyCode } from '@/lib/strapi/types';

const CURRENCIES: CurrencyCode[] = ['USD', 'INR', 'EUR'];

export function CurrencySwitcher() {
  const currency = useShopStore((s) => s.currency);
  const setCurrency = useShopStore((s) => s.setCurrency);

  return (
    <div
      role="group"
      aria-label="Display currency"
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold"
    >
      {CURRENCIES.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setCurrency(code)}
          aria-pressed={currency === code}
          className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
            currency === code
              ? 'bg-[#0f233d] text-white'
              : 'text-slate-600 hover:text-[#0f233d]'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
