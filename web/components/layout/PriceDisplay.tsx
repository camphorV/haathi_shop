'use client';

import { DEFAULT_RATES, formatMoney } from '@/lib/currency';
import { useShopStore } from '@/lib/store';
import type { CurrencyRate } from '@/lib/strapi/types';

export function PriceDisplay({
  amountUsd,
  rates = Object.values(DEFAULT_RATES),
  className = '',
}: {
  amountUsd: number;
  rates?: readonly CurrencyRate[];
  className?: string;
}) {
  const currency = useShopStore((s) => s.currency);
  return <span className={className}>{formatMoney(amountUsd, currency, rates)}</span>;
}
