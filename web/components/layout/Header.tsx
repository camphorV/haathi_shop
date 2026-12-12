import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { ShoppingBag, User } from 'lucide-react';
import { getAuthToken, getCartSlugs } from '@/lib/auth';
import type { GlobalConfig } from '@/lib/strapi/types';
import { CurrencySwitcher } from './CurrencySwitcher';

async function HeaderUserStatus() {
  const [token, cartSlugs] = await Promise.all([getAuthToken(), getCartSlugs()]);

  return (
    <div className="flex items-center gap-2.5">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f233d] hover:border-[#0f233d]"
      >
        <ShoppingBag className="h-4 w-4 text-[#c8102e]" />
        <span>Cart</span>
        {cartSlugs.length > 0 && (
          <span className="rounded-full bg-[#c8102e] px-1.5 py-0.5 text-[10px] font-bold text-white">
            {cartSlugs.length}
          </span>
        )}
      </Link>
      <Link
        href={token ? '/account' : '/login'}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f233d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19345a]"
      >
        <User className="h-3.5 w-3.5" />
        <span>{token ? 'Account' : 'Sign in'}</span>
      </Link>
    </div>
  );
}

export function Header({ globalConfig }: { globalConfig: GlobalConfig }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="h-1 bg-[#c8102e]" />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="HaathiShop logo"
              width={42}
              height={42}
              className="h-10 w-10 object-contain"
              priority
            />
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-[#0f233d]">
                {globalConfig.siteName || 'HaathiShop'}
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Heavy Equipment & Aviation Exchange
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            <Link
              href="/search"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0f233d]"
            >
              Catalogue
            </Link>
            <Link
              href="/category/planes"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0f233d]"
            >
              Aviation
            </Link>
            <Link
              href="/category/cranes"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0f233d]"
            >
              Cranes
            </Link>
            <Link
              href="/category/ships"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0f233d]"
            >
              Marine
            </Link>
            <Link
              href="/compare"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0f233d]"
            >
              Compare
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <CurrencySwitcher />
          <Suspense
            fallback={
              <div className="flex items-center gap-2">
                <span className="h-8 w-16 animate-pulse rounded-lg bg-slate-100" />
                <span className="h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
              </div>
            }
          >
            <HeaderUserStatus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
