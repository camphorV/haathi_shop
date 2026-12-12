import { beforeEach, describe, expect, test } from 'vitest';
import { checkRateLimit, clearRateLimitStore } from '../src/middlewares/rate-limit';

describe('enquiry rate limiter', () => {
  beforeEach(() => {
    clearRateLimitStore();
  });

  test('allows up to 5 requests per email within 10 minutes and blocks the 6th', () => {
    const baseTime = 1_700_000_000_000;
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit('buyer@example.com', baseTime + i * 1000)).toBe(true);
    }
    expect(checkRateLimit('BUYER@example.com', baseTime + 60_000)).toBe(false);
    // Allows again after 10-minute window expires
    expect(checkRateLimit('buyer@example.com', baseTime + 601_000)).toBe(true);
  });
});
