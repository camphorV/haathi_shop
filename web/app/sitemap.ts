import type { MetadataRoute } from 'next';
import { getCategories, getProducts } from '@/lib/strapi/queries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  const [categories, productsResult] = await Promise.all([
    getCategories(),
    getProducts({ pageSize: 100 }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/search`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/compare`, changeFrequency: 'weekly', priority: 0.7 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = productsResult.items.map((prod) => ({
    url: `${baseUrl}/product/${prod.slug}`,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
