import type { Context, Next } from 'koa';

const WINDOW_MS = 600_000; // 10 minutes
const MAX_REQUESTS = 5;
const hits = new Map<string, number[]>();

export function clearRateLimitStore(): void {
  hits.clear();
}

export function checkRateLimit(key: string, now = Date.now()): boolean {
  const normalized = key.trim().toLowerCase() || 'anonymous';
  const recent = (hits.get(normalized) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(normalized, recent);
    return false;
  }
  hits.set(normalized, [...recent, now]);
  return true;
}

export default () => async (ctx: Context, next: Next) => {
  const body = (ctx.request.body ?? {}) as { data?: { email?: string } };
  const key = String(body.data?.email ?? ctx.ip ?? 'anonymous');
  if (!checkRateLimit(key)) {
    ctx.status = 429;
    ctx.body = {
      error: {
        status: 429,
        name: 'TooManyRequestsError',
        message: 'Rate limit exceeded: maximum 5 quote requests per email per 10 minutes.',
      },
    };
    return;
  }
  await next();
};
