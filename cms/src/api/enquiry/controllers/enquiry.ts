import { factories } from '@strapi/strapi';
import type { Context } from 'koa';
import { enquiryPayloadSchema } from '../../../utils/enquiry-schema';

export default factories.createCoreController('api::enquiry.enquiry', ({ strapi }) => ({
  async create(ctx: Context) {
    const rawBody = (ctx.request.body ?? {}) as { data?: unknown };
    const parsed = enquiryPayloadSchema.safeParse(rawBody.data ?? rawBody);
    if (!parsed.success) {
      return ctx.badRequest('Validation failed', { issues: parsed.error.flatten().fieldErrors });
    }

    const payload = parsed.data;
    let productDocumentId: string | undefined;
    if (payload.productSlug) {
      const matched = await strapi.documents('api::product.product').findFirst({
        filters: { slug: payload.productSlug },
        status: 'published',
      });
      if (matched) {
        productDocumentId = matched.documentId;
      }
    }

    const created = await strapi.documents('api::enquiry.enquiry').create({
      data: {
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null,
        company: payload.company || null,
        message: payload.message,
        type: payload.type,
        status: 'new',
        productSlug: payload.productSlug ?? null,
        ...(productDocumentId ? { product: productDocumentId } : {}),
      },
    });

    const targetEmail = process.env.SALES_NOTIFY_EMAIL ?? 'sales@haathishop.example';
    if (process.env.SMTP_HOST) {
      try {
        await strapi
          .plugin('email')
          .service('email')
          .send({
            to: targetEmail,
            subject: `[HaathiShop ${payload.type.toUpperCase()}] ${payload.productSlug ?? 'General enquiry'} from ${payload.name}`,
            text: `From: ${payload.name} (${payload.email})\nCompany: ${payload.company || 'N/A'}\nPhone: ${payload.phone || 'N/A'}\nProduct: ${payload.productSlug || 'General'}\n\n${payload.message}`,
          });
      } catch (err) {
        strapi.log.warn(`Email notification skipped: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      strapi.log.info(
        `[Enquiry Logged] id=${created.documentId} type=${payload.type} product=${payload.productSlug ?? 'none'} from=${payload.email}`,
      );
    }

    ctx.status = 201;
    ctx.body = { data: created };
  },
}));
