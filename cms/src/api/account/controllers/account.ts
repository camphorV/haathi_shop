import type { Context } from 'koa';
import { z } from 'zod';

const profileUpdateSchema = z.object({
  company: z.string().trim().max(120).optional().or(z.literal('')),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
});

export default {
  async profile(ctx: Context) {
    const userId = ctx.state.user?.id as number | undefined;
    if (!userId) return ctx.unauthorized('Authentication required');

    const user = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: userId },
      populate: {
        savedProducts: {
          populate: ['category', 'manufacturer', 'images'],
        },
      },
    });
    if (!user) return ctx.notFound('User not found');

    ctx.body = {
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        company: user.company ?? '',
        phone: user.phone ?? '',
        savedProducts: (user.savedProducts ?? []).map((p: { documentId: string; name: string; slug: string; priceUsd: number; availability: string; category?: { name: string; slug: string } | null; manufacturer?: { name: string } | null; images?: Array<{ url: string; alternativeText?: string | null }> | null }) => ({
          documentId: p.documentId,
          name: p.name,
          slug: p.slug,
          priceUsd: p.priceUsd,
          availability: p.availability,
          category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
          manufacturer: p.manufacturer ? { name: p.manufacturer.name } : null,
          images: p.images ?? [],
        })),
      },
    };
  },

  async updateProfile(ctx: Context) {
    const userId = ctx.state.user?.id as number | undefined;
    if (!userId) return ctx.unauthorized('Authentication required');

    const parsed = profileUpdateSchema.safeParse(ctx.request.body ?? {});
    if (!parsed.success) {
      return ctx.badRequest('Invalid profile details', { issues: parsed.error.flatten().fieldErrors });
    }

    const updated = await strapi.db.query('plugin::users-permissions.user').update({
      where: { id: userId },
      data: {
        company: parsed.data.company || null,
        phone: parsed.data.phone || null,
      },
    });

    ctx.body = {
      data: {
        id: updated.id,
        username: updated.username,
        email: updated.email,
        company: updated.company ?? '',
        phone: updated.phone ?? '',
      },
    };
  },

  async toggleSaved(ctx: Context) {
    const userId = ctx.state.user?.id as number | undefined;
    if (!userId) return ctx.unauthorized('Authentication required');

    const productDocId = String(ctx.params.documentId ?? '').trim();
    if (!productDocId) return ctx.badRequest('Product documentId is required');

    const product = await strapi.documents('api::product.product').findFirst({
      filters: { documentId: productDocId },
      status: 'published',
    });
    if (!product) return ctx.notFound('Product not found');

    const user = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: userId },
      populate: ['savedProducts'],
    });
    if (!user) return ctx.notFound('User not found');

    const existing = (user.savedProducts ?? []) as Array<{ id: number; documentId: string }>;
    const alreadySaved = existing.some((item) => item.documentId === product.documentId);
    const nextIds = alreadySaved
      ? existing.filter((item) => item.documentId !== product.documentId).map((item) => item.id)
      : [...existing.map((item) => item.id), product.id];

    await strapi.db.query('plugin::users-permissions.user').update({
      where: { id: userId },
      data: {
        savedProducts: nextIds,
      },
    });

    const refreshed = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: userId },
      populate: ['savedProducts'],
    });
    const savedDocumentIds = ((refreshed?.savedProducts ?? []) as Array<{ documentId: string }>).map(
      (item) => item.documentId,
    );

    ctx.body = {
      saved: !alreadySaved,
      savedDocumentIds,
    };
  },
};
