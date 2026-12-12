// 5% of list price, capped at $25,000 per item so multi-item deposits remain within Stripe limits
export const DEPOSIT_RATE = 0.05;
export const MAX_ITEM_DEPOSIT_USD = 25_000;

export function depositUsd(priceUsd: number): number {
  if (!Number.isFinite(priceUsd) || priceUsd <= 0) {
    throw new Error('Price must be a positive finite number');
  }
  return Math.min(Math.round(priceUsd * DEPOSIT_RATE), MAX_ITEM_DEPOSIT_USD);
}

export function computeOrderTotals(pricesUsd: readonly number[]): {
  totalListedUsd: number;
  depositUsd: number;
  itemDeposits: number[];
} {
  const itemDeposits = pricesUsd.map((price) => depositUsd(price));
  const totalListedUsd = pricesUsd.reduce((sum, price) => sum + Math.round(price), 0);
  const totalDeposit = itemDeposits.reduce((sum, dep) => sum + dep, 0);
  return {
    totalListedUsd,
    depositUsd: totalDeposit,
    itemDeposits,
  };
}
