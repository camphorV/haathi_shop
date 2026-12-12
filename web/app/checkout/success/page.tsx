import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { ClearCartOnMount } from '@/components/checkout/ClearCartOnMount';
import { buttonClasses } from '@/components/ui';

async function SuccessContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const orderNumber = typeof sp.order === 'string' ? sp.order : '';

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xs">
      <ClearCartOnMount />
      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
      <h1 className="mt-4 text-2xl font-extrabold text-[#0f233d]">
        Deposit Payment Submitted
      </h1>
      {orderNumber && (
        <p className="mt-2 font-mono text-sm font-semibold text-slate-700">
          Reference: {orderNumber}
        </p>
      )}
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Strapi confirms reservation status and switches asset availability to{' '}
        <strong>Reserved</strong> upon processing the signed Stripe webhook.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/account/orders" className={buttonClasses('primary', 'md')}>
          View my orders
        </Link>
        <Link href="/search" className={buttonClasses('outline', 'md')}>
          Continue browsing
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto h-64 max-w-lg animate-pulse rounded-2xl bg-slate-200" />}>
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
