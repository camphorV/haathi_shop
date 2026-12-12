import { factories } from '@strapi/strapi';
import type { Context } from 'koa';

export default factories.createCoreController('api::product.product', ({ strapi }) => ({
  async preview(ctx: Context) {
    const expected = process.env.DRAFT_SECRET ?? 'haathishop-dev-draft-secret';
    const provided = ctx.get('x-draft-secret');
    if (!provided || provided !== expected) {
      return ctx.unauthorized('Invalid draft preview secret');
    }
    const slug = String(ctx.params.slug ?? '').trim();
    if (!slug) {
      return ctx.badRequest('Product slug is required');
    }

    const draft = await strapi.documents('api::product.product').findFirst({
      filters: { slug },
      status: 'draft',
      populate: ['category', 'manufacturer', 'images', 'specs', 'seo', 'specSheet'],
    });
    const entry =
      draft ??
      (await strapi.documents('api::product.product').findFirst({
        filters: { slug },
        status: 'published',
        populate: ['category', 'manufacturer', 'images', 'specs', 'seo', 'specSheet'],
      }));

    if (!entry) {
      return ctx.notFound('Product not found');
    }

    ctx.body = { data: entry };
  },
}));
