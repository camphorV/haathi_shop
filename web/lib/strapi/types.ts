export interface MediaFormat {
  url: string;
  width: number;
  height: number;
}

export interface StrapiMedia {
  id?: number;
  documentId?: string;
  url: string;
  alternativeText?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
  formats?: Record<string, MediaFormat> | null;
}

export interface SpecRow {
  id?: number;
  group: string;
  label: string;
  value: string;
  unit?: string | null;
}

export interface SeoData {
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
  canonicalUrl?: string | null;
  ogImage?: StrapiMedia | null;
}

export interface Category {
  documentId: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  sortOrder?: number | null;
  heroImage?: StrapiMedia | null;
}

export interface Manufacturer {
  documentId: string;
  name: string;
  slug: string;
  country?: string | null;
  foundedYear?: number | null;
  website?: string | null;
  logo?: StrapiMedia | null;
}

export type ProductCondition = 'new' | 'used' | 'refurbished';
export type ProductAvailability = 'available' | 'reserved' | 'sold';
export type PriceType = 'fixed' | 'from' | 'onRequest';

export interface Product {
  documentId: string;
  name: string;
  slug: string;
  tagline?: string | null;
  specSummary?: string | null;
  description?: string | null;
  priceUsd: number;
  priceType: PriceType;
  priceAsOf?: string | null;
  priceNote?: string | null;
  estimated: boolean;
  condition: ProductCondition;
  year?: number | null;
  location?: string | null;
  stock: number;
  availability: ProductAvailability;
  featured: boolean;
  images: StrapiMedia[];
  imageCredit?: string | null;
  specSheet?: StrapiMedia | null;
  specs: SpecRow[];
  seo?: SeoData | null;
  category?: Category | null;
  manufacturer?: Manufacturer | null;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface NavLink {
  id?: number;
  label: string;
  href: string;
  isExternal: boolean;
}

export type CurrencyCode = 'USD' | 'INR' | 'EUR';

export interface CurrencyRate {
  id?: number;
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
}

export interface GlobalConfig {
  siteName: string;
  tagline?: string | null;
  footerDisclaimer?: string | null;
  navLinks: NavLink[];
  footerLinks: NavLink[];
  currencyRates: CurrencyRate[];
  defaultSeo?: SeoData | null;
}

export interface HeroSection {
  __component: 'blocks.hero';
  id?: number;
  eyebrow?: string | null;
  headline: string;
  subheadline?: string | null;
  primaryCtaLabel?: string | null;
  primaryCtaHref?: string | null;
  secondaryCtaLabel?: string | null;
  secondaryCtaHref?: string | null;
  backgroundImage?: StrapiMedia | null;
}

export interface CategoryGridSection {
  __component: 'blocks.category-grid';
  id?: number;
  heading: string;
  subheading?: string | null;
  maxItems?: number | null;
}

export interface ProductCarouselSection {
  __component: 'blocks.product-carousel';
  id?: number;
  heading: string;
  subheading?: string | null;
  onlyFeatured?: boolean | null;
}

export interface StatItem {
  id?: number;
  value: string;
  label: string;
  detail?: string | null;
}

export interface StatsSection {
  __component: 'blocks.stats';
  id?: number;
  heading?: string | null;
  items: StatItem[];
}

export interface CtaSection {
  __component: 'blocks.cta';
  id?: number;
  heading: string;
  body?: string | null;
  buttonLabel: string;
  buttonHref: string;
}

export type HomepageSection =
  | HeroSection
  | CategoryGridSection
  | ProductCarouselSection
  | StatsSection
  | CtaSection;

export interface HomepageData {
  title: string;
  sections: HomepageSection[];
  seo?: SeoData | null;
}

export interface OrderItem {
  productDocumentId: string;
  name: string;
  slug: string;
  qty: number;
  unitPriceUsd: number;
  depositUsd: number;
}

export interface Order {
  documentId: string;
  orderNumber: string;
  customerEmail?: string | null;
  items: OrderItem[];
  depositUsd: number;
  totalListedUsd: number;
  status: 'pending' | 'paid' | 'refund_due' | 'cancelled';
  createdAt?: string | null;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  company: string;
  phone: string;
  savedProducts: Array<{
    documentId: string;
    name: string;
    slug: string;
    priceUsd: number;
    availability: string;
    category?: { name: string; slug: string } | null;
    manufacturer?: { name: string } | null;
    images: StrapiMedia[];
  }>;
}
