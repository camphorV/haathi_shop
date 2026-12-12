import Link from 'next/link';
import type { GlobalConfig } from '@/lib/strapi/types';

export function Footer({ globalConfig }: { globalConfig: GlobalConfig }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-[#0f233d] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-base font-bold text-white">{globalConfig.siteName || 'HaathiShop'}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {globalConfig.tagline ||
                'Industrial Aviation, Marine & Heavy Machinery Procurement'}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Divisions
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {(globalConfig.footerLinks.length > 0
                ? globalConfig.footerLinks
                : [
                    { label: 'Planes', href: '/category/planes', isExternal: false },
                    { label: 'Helicopters', href: '/category/helicopters', isExternal: false },
                    { label: 'Cranes', href: '/category/cranes', isExternal: false },
                    { label: 'Submersibles', href: '/category/submersibles', isExternal: false },
                    { label: 'Ships', href: '/category/ships', isExternal: false },
                    { label: 'Yachts', href: '/category/yachts', isExternal: false },
                  ]
              ).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Procurement & Notice
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {globalConfig.footerDisclaimer ||
                'Demo store, not real listings. All prices are indicative market figures; request a binding quote prior to procurement.'}
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>Demo store, not real listings. Built with Next.js, TypeScript & Strapi 5.</span>
          <div className="flex gap-4">
            <Link href="/search" className="hover:text-white">
              Search Fleet
            </Link>
            <Link href="/compare" className="hover:text-white">
              Compare Specs
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
