import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { checkoutAction, removeFromCartAction } from '@/app/actions';
import { PriceDisplay } from '@/components/layout/PriceDisplay';
import { Badge, Button, buttonClasses, ProductGridSkeleton } from '@/components/ui';
import { getAuthToken, getCartSlugs } from '@/lib/auth';
import { depositUsd } from '@/lib/currency';
import { mediaUrl } from '@/lib/strapi/client';
import { getGlobalConfig, getProductsBySlugs } from '@/lib/strapi/queries';

export const metadata: Metadata = {
  title: 'Reservation Cart',
  description: 'Review equipment reservation deposits calculated authoritatively by Strapi.',
};

async function CartContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const errorCode = typeof sp.error === 'string' ? sp.error : '';

  const [slugs, token, globalConfig] = await Promise.all([
    getCartSlugs(),
    getAuthToken(),
    getGlobalConfig(),
  ]);
  const items = await getProductsBySlugs(slugs);
  const totalDepositUsd = items.reduce((sum, p) => sum + depositUsd(p.priceUsd), 0);
  const totalListedUsd = items.reduce((sum, p) => sum + p.priceUsd, 0);
  const hasUnavailable = items.some((p) => p.availability !== 'available');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0f233d]">Reservation Cart</h1>
        <p className="mt-1 text-sm text-slate-600">
          Reserve equipment availability with a 5% refundable deposit (capped at $25,000 USD per asset).
        </p>
      </div>

      {errorCode === 'stripe_unconfigured' && (
        <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>Stripe test keys required:</strong> Set <code>STRIPE_SECRET_KEY</code> and{' '}
          <code>STRIPE_WEBHOOK_SECRET</code> in <code>cms/.env</code> to launch a real Stripe Checkout test session.
        </div>
      )}
      {errorCode === 'checkout_failed' && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          Checkout could not start. Remove any reserved items or sign in again.
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-[#0f233d]">Your reservation cart is empty.</p>
          <p className="mt-1 text-sm text-slate-600">
            Explore aircraft, cranes, submersibles, and vessels to queue a deposit reservation.
          </p>
          <Link href="/search" className={buttonClasses('primary', 'md', 'mt-5')}>
            Browse equipment
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => {
              const img = mediaUrl(item.images[0]?.formats?.small?.url ?? item.images[0]?.url);
              const dep = depositUsd(item.priceUsd);
              return (
                <div
                  key={item.documentId}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {img && (
                        <Image src={img} alt={item.name} fill sizes="128px" className="object-cover" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-base font-bold text-[#0f233d] hover:text-[#c8102e]"
                        >
                          {item.name}
                        </Link>
                        {item.availability !== 'available' && (
                          <Badge variant="reserved">{item.availability}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        Listed: <PriceDisplay amountUsd={item.priceUsd} rates={globalConfig.currencyRates} />
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-[#c8102e]">
                        Deposit: <PriceDisplay amountUsd={dep} rates={globalConfig.currencyRates} />
                      </p>
                    </div>
                  </div>
                  <form action={removeFromCartAction.bind(null, item.slug)}>
                    <Button type="submit" variant="outline" size="sm">
                      Remove
                    </Button>
                  </form>
                </div>
              );
            })}
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4 h-fit">
            <h2 className="text-lg font-extrabold text-[#0f233d]">Deposit Summary</h2>
            <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Assets queued</dt>
                <dd className="font-mono font-semibold text-[#0f233d]">{items.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Combined listed value</dt>
                <dd className="font-mono font-semibold text-[#0f233d]">
                  <PriceDisplay amountUsd={totalListedUsd} rates={globalConfig.currencyRates} />
                </dd>
              </div>
              <div className="flex justify-between pt-2 text-base font-extrabold">
                <dt className="text-[#0f233d]">Due now (USD deposit)</dt>
                <dd className="font-mono text-[#c8102e]">
                  ${totalDepositUsd.toLocaleString('en-US')}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Strapi recomputes all prices and caps deposits at $25,000 per unit before opening Stripe Checkout.
            </p>
            <div className="mt-5">
              {token ? (
                <form action={checkoutAction}>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={hasUnavailable}
                    className="w-full"
                  >
                    Pay reservation deposit
                  </Button>
                </form>
              ) : (
                <Link href="/login?next=/cart" className={buttonClasses('secondary', 'lg', 'w-full')}>
                  Sign in to reserve
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ProductGridSkeleton count={2} />}>
      <CartContent searchParams={searchParams} />
    </Suspense>
  );
}
