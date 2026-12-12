import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { signOutAction } from '@/app/actions';
import { ProfileForm } from '@/components/account/ProfileForm';
import { Badge, Button, buttonClasses, ProductGridSkeleton } from '@/components/ui';
import { getCurrentProfile, getMyOrders } from '@/lib/auth';

async function AccountDashboard() {
  const [profile, orders] = await Promise.all([getCurrentProfile(), getMyOrders()]);
  if (!profile) {
    redirect('/login?next=/account');
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#c8102e]">
            Procurement Account
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0f233d]">{profile.username}</h1>
          <p className="text-sm text-slate-600">{profile.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/account/orders" className={buttonClasses('outline', 'sm')}>
            Orders ({orders.length})
          </Link>
          <Link href="/account/saved" className={buttonClasses('outline', 'sm')}>
            Saved Assets ({profile.savedProducts.length})
          </Link>
          <form action={signOutAction}>
            <Button type="submit" variant="secondary" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
          <h2 className="text-lg font-extrabold text-[#0f233d]">Organization Details</h2>
          <p className="mt-1 mb-4 text-xs text-slate-500">
            Stored on your Strapi user profile for pre-filled inspection coordination.
          </p>
          <ProfileForm initialCompany={profile.company} initialPhone={profile.phone} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#0f233d]">Recent Reservations</h2>
            <Link href="/account/orders" className="text-xs font-semibold text-[#c8102e] underline">
              View all
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">No reservation deposits recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {orders.slice(0, 4).map((order) => (
                <li key={order.documentId} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <div className="font-mono font-bold text-[#0f233d]">{order.orderNumber}</div>
                    <div className="text-xs text-slate-500">
                      {order.items.map((item) => item.name).join(', ')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-semibold text-[#c8102e]">
                      ${order.depositUsd.toLocaleString('en-US')}
                    </div>
                    <Badge variant={order.status === 'paid' ? 'available' : 'reserved'}>
                      {order.status}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<ProductGridSkeleton count={2} />}>
      <AccountDashboard />
    </Suspense>
  );
}
