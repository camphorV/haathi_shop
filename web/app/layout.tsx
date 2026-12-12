import type { Metadata } from 'next';
import { CompareFloatingBar } from '@/components/layout/CompareFloatingBar';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { getGlobalConfig } from '@/lib/strapi/queries';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const global = await getGlobalConfig();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: global.defaultSeo?.metaTitle || 'HaathiShop: Heavy Equipment & Aviation Exchange',
      template: '%s | HaathiShop',
    },
    description:
      global.defaultSeo?.metaDescription ||
      'Browse planes, helicopters, cranes, forklifts, earthmoving machinery, submersibles, ships, and yachts backed by Strapi 5 and Next.js.',
    openGraph: {
      type: 'website',
      siteName: global.siteName || 'HaathiShop',
      title: global.defaultSeo?.metaTitle || 'HaathiShop',
      description:
        global.defaultSeo?.metaDescription ||
        'Industrial procurement storefront for aviation, marine vessels, and heavy lifting equipment.',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const globalConfig = await getGlobalConfig();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#f8fafc] text-slate-900">
        <Header globalConfig={globalConfig} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <Footer globalConfig={globalConfig} />
        <CompareFloatingBar />
      </body>
    </html>
  );
}
