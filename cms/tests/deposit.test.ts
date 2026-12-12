import { describe, expect, test } from 'vitest';
import { computeOrderTotals, depositUsd } from '../src/utils/deposit';

describe('deposit calculation', () => {
  test('computes 5% of list price for items under the cap', () => {
    expect(depositUsd(35_000)).toBe(1_750);
    expect(depositUsd(419_620)).toBe(20_981);
  });

  test('caps per-item deposit at $25,000 for multi-million-dollar assets', () => {
    expect(depositUsd(6_000_000)).toBe(25_000);
    expect(depositUsd(25_000_000)).toBe(25_000);
  });

  test('rejects zero or negative prices', () => {
    expect(() => depositUsd(0)).toThrow();
    expect(() => depositUsd(-100)).toThrow();
  });

  test('aggregates multi-item cart totals authoritatively', () => {
    const totals = computeOrderTotals([35_000, 4_600_000]);
    expect(totals.itemDeposits).toEqual([1_750, 25_000]);
    expect(totals.depositUsd).toBe(26_750);
    expect(totals.totalListedUsd).toBe(4_635_000);
  });
});
