import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Badge, buttonClasses, ProductGridSkeleton } from '@/components/ui';
import { getAuthToken, getMyOrders } from '@/lib/auth';

async function OrdersList() {
  const token = await getAuthToken();
  if (!token) redirect('/login?next=/account/orders');

  const orders = await getMyOrders();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f233d]">Reservation Orders</h1>
          <p className="mt-1 text-sm text-slate-600">
            Scoped strictly to your authenticated buyer account in Strapi.
          </p>
        </div>
        <Link href="/account" className={buttonClasses('outline', 'sm')}>
          &larr; Back to Account
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">You have not placed any reservation deposits yet.</p>
          <Link href="/search" className={buttonClasses('primary', 'md', 'mt-4')}>
            Browse equipment
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.documentId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono text-base font-bold text-[#0f233d]">
                    {order.orderNumber}
                  </span>
                  {order.createdAt && (
                    <span className="ml-3 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        dateStyle: 'medium',
                      })}
                    </span>
                  )}
                </div>
                <Badge variant={order.status === 'paid' ? 'available' : 'reserved'}>
                  {order.status.toUpperCase()}
                </Badge>
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {order.items.map((item, idx) => (
                  <li key={`${item.slug}-${idx}`} className="flex justify-between">
                    <Link href={`/product/${item.slug}`} className="font-semibold text-[#0f233d] hover:text-[#c8102e]">
                      {item.name}
                    </Link>
                    <span className="font-mono text-slate-600">
                      ${item.depositUsd.toLocaleString('en-US')} deposit (of ${item.unitPriceUsd.toLocaleString('en-US')})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<ProductGridSkeleton count={2} />}>
      <OrdersList />
    </Suspense>
  );
}
