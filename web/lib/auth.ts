import { cookies } from 'next/headers';
import { getServerStrapiUrl } from './strapi/client';
import { orderSchema, userProfileSchema } from './strapi/schemas';
import type { Order, UserProfile } from './strapi/types';
import { z } from 'zod';

export const TOKEN_COOKIE = 'hs_token';
export const CART_COOKIE = 'hs_cart';

export async function getAuthToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? null;
}

export async function getCartSlugs(): Promise<string[]> {
  const store = await cookies();
  const raw = store.get(CART_COOKIE)?.value ?? '';
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function getCurrentProfile(): Promise<UserProfile | null> {
  const token = await getAuthToken();
  if (!token) return null;

  try {
    const res = await fetch(`${getServerStrapiUrl()}/api/account/profile`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    const parsed = z.object({ data: userProfileSchema }).safeParse(json);
    return parsed.success ? parsed.data.data : null;
  } catch {
    return null;
  }
}

export async function getMyOrders(): Promise<Order[]> {
  const token = await getAuthToken();
  if (!token) return [];

  try {
    const res = await fetch(`${getServerStrapiUrl()}/api/orders/mine`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const json: unknown = await res.json();
    const parsed = z.object({ data: z.array(orderSchema) }).safeParse(json);
    return parsed.success ? parsed.data.data : [];
  } catch {
    return [];
  }
}
