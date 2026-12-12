import type { CurrencyCode, CurrencyRate } from './strapi/types';

export const DEFAULT_RATES: Record<CurrencyCode, CurrencyRate> = {
  USD: { code: 'USD', symbol: '$', rateFromUsd: 1 },
  INR: { code: 'INR', symbol: '₹', rateFromUsd: 85.5 },
  EUR: { code: 'EUR', symbol: '€', rateFromUsd: 0.92 },
};

export const DEPOSIT_RATE = 0.05;
export const MAX_ITEM_DEPOSIT_USD = 25_000;

export function depositUsd(priceUsd: number): number {
  if (!Number.isFinite(priceUsd) || priceUsd <= 0) return 0;
  return Math.min(Math.round(priceUsd * DEPOSIT_RATE), MAX_ITEM_DEPOSIT_USD);
}

export function formatMoney(
  amountUsd: number,
  currency: CurrencyCode = 'USD',
  rates: readonly CurrencyRate[] = [],
): string {
  const rateEntry = rates.find((r) => r.code === currency) ?? DEFAULT_RATES[currency];
  const converted = Math.round(amountUsd * rateEntry.rateFromUsd);
  const locale = currency === 'INR' ? 'en-IN' : currency === 'EUR' ? 'de-DE' : 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(converted);
}
