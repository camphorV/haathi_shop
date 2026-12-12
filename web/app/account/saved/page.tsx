import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { UnsaveButton } from '@/components/account/UnsaveButton';
import { Badge, buttonClasses, ProductGridSkeleton } from '@/components/ui';
import { getCurrentProfile } from '@/lib/auth';
import { mediaUrl } from '@/lib/strapi/client';

async function SavedList() {
  const profile = await getCurrentProfile();
  if (!profile) redirect('/login?next=/account/saved');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f233d]">Saved Fleet Assets</h1>
          <p className="mt-1 text-sm text-slate-600">
            Bookmarked equipment persisted via your Strapi user relation.
          </p>
        </div>
        <Link href="/account" className={buttonClasses('outline', 'sm')}>
          &larr; Back to Account
        </Link>
      </div>

      {profile.savedProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">No saved equipment yet.</p>
          <Link href="/search" className={buttonClasses('primary', 'md', 'mt-4')}>
            Explore fleet
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {profile.savedProducts.map((item) => {
            const img = mediaUrl(item.images[0]?.url);
            return (
              <div
                key={item.documentId}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <Link href={`/product/${item.slug}`} className="relative aspect-video bg-slate-100">
                  {img && (
                    <Image
                      src={img}
                      alt={item.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase text-slate-500">
                      {item.category?.name ?? 'Equipment'}
                    </span>
                    <Badge variant={item.availability === 'reserved' ? 'reserved' : 'available'}>
                      {item.availability}
                    </Badge>
                  </div>
                  <Link
                    href={`/product/${item.slug}`}
                    className="mt-1 text-lg font-bold text-[#0f233d] hover:text-[#c8102e]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 font-mono text-base font-extrabold text-[#c8102e]">
                    ${item.priceUsd.toLocaleString('en-US')}
                  </p>
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                    <Link href={`/product/${item.slug}`} className="text-xs font-semibold text-[#0f233d] underline">
                      Inspect
                    </Link>
                    <UnsaveButton documentId={item.documentId} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SavedPage() {
  return (
    <Suspense fallback={<ProductGridSkeleton count={3} />}>
      <SavedList />
    </Suspense>
  );
}
