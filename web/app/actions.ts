'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { CART_COOKIE, getAuthToken, getCartSlugs, TOKEN_COOKIE } from '@/lib/auth';
import { enquiryFormSchema } from '@/lib/enquiry-schema';
import { getServerStrapiUrl } from '@/lib/strapi/client';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
} as const;

export async function addToCartAction(slug: string): Promise<void> {
  const existing = await getCartSlugs();
  const next = [...new Set([...existing, slug])];
  (await cookies()).set(CART_COOKIE, next.join(','), cookieOptions);
  revalidatePath('/cart');
  redirect('/cart');
}

export async function removeFromCartAction(slug: string): Promise<void> {
  const existing = await getCartSlugs();
  const next = existing.filter((item) => item !== slug);
  (await cookies()).set(CART_COOKIE, next.join(','), cookieOptions);
  revalidatePath('/cart');
  redirect('/cart');
}

export async function clearCartAction(): Promise<void> {
  (await cookies()).delete(CART_COOKIE);
  revalidatePath('/cart');
}

export interface ActionState {
  ok: boolean;
  message: string;
}

export async function submitEnquiryAction(
  productSlug: string,
  values: unknown,
): Promise<ActionState> {
  const parsed = enquiryFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: 'Please check the form fields and try again.' };
  }

  try {
    const res = await fetch(`${getServerStrapiUrl()}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: {
          ...parsed.data,
          productSlug,
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 429) {
      return {
        ok: false,
        message: 'Rate limit reached: maximum 5 quote requests per email every 10 minutes.',
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        message: 'Quote submission failed. Verify your inputs or try again shortly.',
      };
    }

    return {
      ok: true,
      message: 'Quote dossier request recorded in Strapi. Our procurement desk will follow up shortly.',
    };
  } catch {
    return {
      ok: false,
      message: 'Could not reach the CMS backend. Ensure Strapi is running on port 1337.',
    };
  }
}

const authResponseSchema = z.object({
  jwt: z.string(),
  user: z.object({ id: z.number(), email: z.string() }),
});

export async function loginAction(
  _prevState: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const identifier = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const nextPath = String(formData.get('next') ?? '/account');
  const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/account';

  try {
    const res = await fetch(`${getServerStrapiUrl()}/api/auth/local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });

    if (!res.ok) {
      return { ok: false, message: 'Invalid email or password.' };
    }

    const json: unknown = await res.json();
    const parsed = authResponseSchema.safeParse(json);
    if (!parsed.success) {
      return { ok: false, message: 'Unexpected authentication response from Strapi.' };
    }

    (await cookies()).set(TOKEN_COOKIE, parsed.data.jwt, {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 7,
    });
  } catch {
    return { ok: false, message: 'Strapi authentication service is unreachable.' };
  }

  redirect(safeNext);
}

export async function registerAction(
  _prevState: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const username = String(formData.get('username') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const company = String(formData.get('company') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();

  if (password.length < 6) {
    return { ok: false, message: 'Password must be at least 6 characters.' };
  }

  let jwt = '';
  try {
    const res = await fetch(`${getServerStrapiUrl()}/api/auth/local/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username || email,
        email,
        password,
      }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      return {
        ok: false,
        message: errBody.error?.message ?? 'Account registration failed (email or username may exist).',
      };
    }

    const json: unknown = await res.json();
    const parsed = authResponseSchema.safeParse(json);
    if (!parsed.success) {
      return { ok: false, message: 'Unexpected registration response from Strapi.' };
    }
    jwt = parsed.data.jwt;

    if (company || phone) {
      await fetch(`${getServerStrapiUrl()}/api/account/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({ company, phone }),
      });
    }

    (await cookies()).set(TOKEN_COOKIE, jwt, {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 7,
    });
  } catch {
    return { ok: false, message: 'Strapi registration service is unreachable.' };
  }

  redirect('/account');
}

export async function signOutAction(): Promise<void> {
  (await cookies()).delete(TOKEN_COOKIE);
  redirect('/');
}

export async function updateProfileAction(
  _prevState: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const token = await getAuthToken();
  if (!token) {
    redirect('/login?next=/account');
  }

  const company = String(formData.get('company') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();

  try {
    const res = await fetch(`${getServerStrapiUrl()}/api/account/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ company, phone }),
    });
    if (!res.ok) {
      return { ok: false, message: 'Could not save company profile changes.' };
    }
    revalidatePath('/account');
    return { ok: true, message: 'Procurement profile updated.' };
  } catch {
    return { ok: false, message: 'Unable to reach Strapi backend.' };
  }
}

export async function toggleSavedAction(documentId: string): Promise<{
  ok: boolean;
  saved: boolean;
  requiresAuth?: boolean;
}> {
  const token = await getAuthToken();
  if (!token) {
    return { ok: false, saved: false, requiresAuth: true };
  }

  try {
    const res = await fetch(
      `${getServerStrapiUrl()}/api/account/saved/${encodeURIComponent(documentId)}`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    if (!res.ok) return { ok: false, saved: false };
    const json = (await res.json()) as { saved?: boolean };
    revalidatePath('/account/saved');
    revalidatePath('/account');
    return { ok: true, saved: Boolean(json.saved) };
  } catch {
    return { ok: false, saved: false };
  }
}

export async function checkoutAction(): Promise<void> {
  const token = await getAuthToken();
  if (!token) {
    redirect('/login?next=/cart');
  }

  const slugs = await getCartSlugs();
  if (slugs.length === 0) {
    redirect('/cart?error=empty');
  }

  let checkoutUrl = '';
  try {
    const res = await fetch(`${getServerStrapiUrl()}/api/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ slugs }),
    });

    if (res.status === 503) {
      redirect('/cart?error=stripe_unconfigured');
    }
    if (!res.ok) {
      redirect('/cart?error=checkout_failed');
    }

    const json = (await res.json()) as { url?: string };
    if (!json.url) {
      redirect('/cart?error=checkout_failed');
    }
    checkoutUrl = json.url;
  } catch (err) {
    // Re-throw Next.js internal redirect errors
    if (err && typeof err === 'object' && 'digest' in err) throw err;
    redirect('/cart?error=checkout_failed');
  }

  redirect(checkoutUrl);
}
