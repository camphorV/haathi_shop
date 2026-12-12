import qs from 'qs';
import type { z } from 'zod';

export function getServerStrapiUrl(): string {
  return process.env.STRAPI_URL ?? process.env.NEXT_PUBLIC_STRAPI_URL ?? 'http://127.0.0.1:1337';
}

export function getPublicStrapiUrl(): string {
  return process.env.NEXT_PUBLIC_STRAPI_URL ?? 'http://localhost:1337';
}

export function mediaUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return rawUrl;
  }
  const base = getPublicStrapiUrl().replace(/\/$/, '');
  const path = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${base}${path}`;
}

export class StrapiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StrapiUnavailableError';
  }
}

export interface StrapiFetchOptions<TSchema extends z.ZodTypeAny> {
  path: string;
  query?: Record<string, unknown>;
  schema: TSchema;
  headers?: Record<string, string>;
  cache?: RequestCache;
  token?: string;
}

export async function strapiFetch<TSchema extends z.ZodTypeAny>({
  path,
  query,
  schema,
  headers,
  cache = 'no-store',
  token,
}: StrapiFetchOptions<TSchema>): Promise<z.infer<TSchema>> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const queryString = query ? qs.stringify(query, { encodeValuesOnly: true }) : '';
  const url = `${getServerStrapiUrl().replace(/\/$/, '')}/api${cleanPath}${queryString ? `?${queryString}` : ''}`;

  const authToken = token ?? process.env.STRAPI_API_TOKEN;
  let response: Response;
  try {
    response = await fetch(url, {
      cache,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    throw new StrapiUnavailableError(
      `Unable to reach Strapi at ${url}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Strapi HTTP ${response.status} on ${cleanPath}: ${body.slice(0, 300)}`);
  }

  const json: unknown = await response.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new Error(`Strapi response validation failed on ${cleanPath}: ${parsed.error.message}`);
  }
  return parsed.data;
}
