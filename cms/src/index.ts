import type { Core } from '@strapi/strapi';
import { seedCatalog } from '../database/seeds/seed';
import { notifyNextRevalidate } from './utils/revalidate';

let isBootstrapping = false;

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    // Lifecycle hook to revalidate Next.js pages when products, categories, or homepage change
    strapi.documents.use(async (context, next) => {
      const result = await next();
      if (isBootstrapping) return result;
      const targetActions = ['create', 'update', 'delete', 'publish', 'unpublish'];
      if (
        targetActions.includes(context.action) &&
        ['api::product.product', 'api::category.category', 'api::homepage.homepage', 'api::global.global'].includes(
          context.uid,
        )
      ) {
        const docResult = result as { slug?: string } | null | undefined;
        const slug = docResult && typeof docResult === 'object' ? docResult.slug : undefined;
        void notifyNextRevalidate({
          tags: [
            'products',
            'categories',
            'homepage',
            'global',
            ...(slug ? [`product:${slug}`, `category:${slug}`] : []),
          ],
          paths: ['/', '/search', ...(slug ? [`/product/${slug}`, `/category/${slug}`] : [])],
        });
      }
      return result;
    });
  },

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    isBootstrapping = true;
    try {
      await seedCatalog(strapi);
    } finally {
      isBootstrapping = false;
    }
  },
};
