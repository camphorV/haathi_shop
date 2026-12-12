import { describe, expect, test } from 'vitest';
import { depositUsd, formatMoney } from '@/lib/currency';

describe('currency and deposit helpers', () => {
  test('calculates 5% deposit capped at $25,000 USD', () => {
    expect(depositUsd(35_000)).toBe(1_750);
    expect(depositUsd(419_620)).toBe(20_981);
    expect(depositUsd(4_600_000)).toBe(25_000);
    expect(depositUsd(0)).toBe(0);
  });

  test('formats USD, INR, and EUR accurately', () => {
    expect(formatMoney(100_000, 'USD')).toBe('$100,000');
    expect(formatMoney(100_000, 'EUR')).toContain('92');
    expect(formatMoney(100_000, 'INR')).toContain('85,50,000');
  });
});
