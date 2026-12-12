import fs from 'fs';
import path from 'path';
import type { Core } from '@strapi/strapi';
import catalog from './data/catalog.json';

type SeedImageMeta = {
  id: number;
  documentId: string;
  url: string;
};

async function ensureUploadedImage(
  strapi: Core.Strapi,
  filename: string,
  altText: string,
  caption: string,
): Promise<SeedImageMeta | null> {
  const existing = await strapi.db.query('plugin::upload.file').findOne({
    where: { name: filename },
  });
  if (existing) {
    return { id: existing.id, documentId: existing.documentId, url: existing.url };
  }

  const assetsDir = path.resolve(process.cwd(), 'database', 'seeds', 'assets');
  const filepath = path.join(assetsDir, filename);
  if (!fs.existsSync(filepath)) {
    strapi.log.warn(`[Seed] Missing asset file: ${filepath}`);
    return null;
  }

  const stats = fs.statSync(filepath);
  const uploadService = strapi.plugin('upload').service('upload');
  const uploaded = await uploadService.upload({
    data: {
      fileInfo: [
        {
          name: filename,
          alternativeText: altText,
          caption,
        },
      ],
    },
    files: [
      {
        filepath,
        originalFilename: filename,
        mimetype: 'image/jpeg',
        detectedMimeType: 'image/jpeg',
        size: stats.size,
      },
    ],
  });

  const file = uploaded[0];
  if (!file) return null;
  return { id: file.id, documentId: file.documentId, url: file.url };
}

export async function ensurePermissions(strapi: Core.Strapi): Promise<void> {
  const grants: Record<string, string[]> = {
    public: [
      'api::category.category.find',
      'api::category.category.findOne',
      'api::manufacturer.manufacturer.find',
      'api::manufacturer.manufacturer.findOne',
      'api::product.product.find',
      'api::product.product.findOne',
      'api::enquiry.enquiry.create',
      'api::homepage.homepage.find',
      'api::global.global.find',
    ],
    authenticated: [
      'api::order.order.checkout',
      'api::order.order.mine',
      'api::order.order.find',
      'api::order.order.findOne',
      'api::account.account.profile',
      'api::account.account.updateProfile',
      'api::account.account.toggleSaved',
    ],
  };

  for (const [roleType, actions] of Object.entries(grants)) {
    const role = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { type: roleType },
    });
    if (!role) continue;

    const permissionsRepo = strapi.db.query('plugin::users-permissions.permission');
    for (const action of actions) {
      const existing = await permissionsRepo.findOne({ where: { action, role: role.id } });
      if (!existing) {
        await permissionsRepo.create({ data: { action, role: role.id } });
      }
    }
  }
}

export async function seedCatalog(strapi: Core.Strapi): Promise<void> {
  await ensurePermissions(strapi);

  const productCount = await strapi.documents('api::product.product').count({ status: 'published' });
  if (productCount >= catalog.products.length) {
    return;
  }

  strapi.log.info('[Seed] Seeding HaathiShop categories, manufacturers, products, and single types...');

  const categoryBySlug = new Map<string, string>();
  const categoryFirstImage = new Map<string, number>();

  for (const cat of catalog.categories) {
    const existing = await strapi.documents('api::category.category').findFirst({
      filters: { slug: cat.slug },
    });
    if (existing) {
      categoryBySlug.set(cat.slug, existing.documentId);
      continue;
    }
    const created = await strapi.documents('api::category.category').create({
      data: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
      },
    });
    categoryBySlug.set(cat.slug, created.documentId);
  }

  const manufacturerBySlug = new Map<string, string>();
  for (const mfg of catalog.manufacturers) {
    const existing = await strapi.documents('api::manufacturer.manufacturer').findFirst({
      filters: { slug: mfg.slug },
    });
    if (existing) {
      manufacturerBySlug.set(mfg.slug, existing.documentId);
      continue;
    }
    const created = await strapi.documents('api::manufacturer.manufacturer').create({
      data: {
        name: mfg.name,
        slug: mfg.slug,
        country: mfg.country,
        foundedYear: mfg.foundedYear,
        website: mfg.website,
      },
    });
    manufacturerBySlug.set(mfg.slug, created.documentId);
  }

  let heroBgId: number | null = null;

  for (const prod of catalog.products) {
    const uploaded = await ensureUploadedImage(
      strapi,
      prod.imageFile,
      `${prod.name}: ${prod.tagline}`,
      prod.imageCredit,
    );

    if (uploaded && !categoryFirstImage.has(prod.categorySlug)) {
      categoryFirstImage.set(prod.categorySlug, uploaded.id);
    }
    if (prod.slug === 'pilatus-pc-12-ngx' && uploaded) {
      heroBgId = uploaded.id;
    }

    const existing = await strapi.documents('api::product.product').findFirst({
      filters: { slug: prod.slug },
    });

    const categoryDocId = categoryBySlug.get(prod.categorySlug);
    const manufacturerDocId = manufacturerBySlug.get(prod.manufacturerSlug);

    if (!existing) {
      const created = await strapi.documents('api::product.product').create({
        data: {
          name: prod.name,
          slug: prod.slug,
          tagline: prod.tagline,
          specSummary: prod.specSummary,
          description: prod.description,
          priceUsd: prod.priceUsd,
          priceType: prod.priceType as 'fixed' | 'from' | 'onRequest',
          priceAsOf: prod.priceAsOf,
          priceNote: prod.priceNote,
          estimated: prod.estimated,
          condition: prod.condition as 'new' | 'used' | 'refurbished',
          year: prod.year,
          location: prod.location,
          stock: prod.stock,
          availability: prod.availability as 'available' | 'reserved' | 'sold',
          featured: prod.featured,
          imageCredit: prod.imageCredit,
          ...(uploaded ? { images: [uploaded.id] } : {}),
          specs: prod.specs,
          seo: {
            metaTitle: `${prod.name} | HaathiShop`.slice(0, 70),
            metaDescription: `${prod.specSummary}. Indicative $${prod.priceUsd.toLocaleString('en-US')}.`.slice(0, 158),
            keywords: `${prod.name}, ${prod.categorySlug}, heavy equipment, HaathiShop`,
          },
          ...(categoryDocId ? { category: categoryDocId } : {}),
          ...(manufacturerDocId ? { manufacturer: manufacturerDocId } : {}),
        },
      });
      await strapi.documents('api::product.product').publish({
        documentId: created.documentId,
      });
    }
  }

  for (const [slug, imgId] of categoryFirstImage.entries()) {
    const docId = categoryBySlug.get(slug);
    if (docId) {
      await strapi.documents('api::category.category').update({
        documentId: docId,
        data: { heroImage: imgId },
      });
    }
  }

  const existingGlobal = await strapi.documents('api::global.global').findFirst({});
  if (!existingGlobal) {
    await strapi.documents('api::global.global').create({
      data: {
        siteName: 'HaathiShop',
        tagline: 'Industrial Aviation, Marine & Heavy Machinery Procurement',
        footerDisclaimer:
          'Demo storefront, not real listings. Indicative market prices as of Jan 2026. Request a binding quote prior to procurement.',
        navLinks: [
          { label: 'Catalogue', href: '/search', isExternal: false },
          { label: 'Compare', href: '/compare', isExternal: false },
          { label: 'Cart', href: '/cart', isExternal: false },
          { label: 'Account', href: '/account', isExternal: false },
        ],
        footerLinks: [
          { label: 'Planes', href: '/category/planes', isExternal: false },
          { label: 'Helicopters', href: '/category/helicopters', isExternal: false },
          { label: 'Cranes', href: '/category/cranes', isExternal: false },
          { label: 'Submersibles', href: '/category/submersibles', isExternal: false },
          { label: 'Ships', href: '/category/ships', isExternal: false },
          { label: 'Yachts', href: '/category/yachts', isExternal: false },
        ],
        currencyRates: [
          { code: 'USD', symbol: '$', rateFromUsd: 1.0 },
          { code: 'INR', symbol: '₹', rateFromUsd: 85.5 },
          { code: 'EUR', symbol: '€', rateFromUsd: 0.92 },
        ],
        defaultSeo: {
          metaTitle: 'HaathiShop: Heavy Equipment, Aircraft & Marine Vessels'.slice(0, 70),
          metaDescription:
            'Procurement storefront for planes, helicopters, cranes, forklifts, earthmoving gear, submersibles, ships, and motor yachts.'.slice(0, 158),
        },
      },
    });
  }

  const existingHomepage = await strapi.documents('api::homepage.homepage').findFirst({});
  if (!existingHomepage) {
    const createdHome = await strapi.documents('api::homepage.homepage').create({
      data: {
        title: 'HaathiShop Heavy Equipment Storefront',
        sections: [
          {
            __component: 'blocks.hero',
            eyebrow: 'DIRECT ASSET PROCUREMENT & RESERVATION',
            headline: 'Aircraft, cranes, submersibles, and ships, priced transparently.',
            subheadline:
              'Inspect specifications across 8 heavy-industry categories, compare hardware side-by-side, submit binding quote enquiries, or lock availability with a 5% Stripe reservation deposit.',
            primaryCtaLabel: 'Explore full fleet',
            primaryCtaHref: '/search',
            secondaryCtaLabel: 'Compare assets',
            secondaryCtaHref: '/compare',
            ...(heroBgId ? { backgroundImage: heroBgId } : {}),
          },
          {
            __component: 'blocks.stats',
            heading: 'Procurement Pipeline Benchmarks',
            items: [
              { value: '17', label: 'Verified Asset Models', detail: 'Real-world specs across air, land & sea' },
              { value: '8', label: 'Equipment Divisions', detail: 'Aviation, marine, lifting & earthmoving' },
              { value: '5% / $25k', label: 'Capped Deposit Hold', detail: 'Server-computed Stripe reservation' },
              { value: '< 1s', label: 'On-Demand ISR', detail: 'Webhook cache invalidation from Strapi' },
            ],
          },
          {
            __component: 'blocks.category-grid',
            heading: 'Browse by Division',
            subheading: 'Filter active inventory across fixed-wing aviation, rotorcraft, port lifting, earthmoving, and marine vessels.',
            maxItems: 8,
          },
          {
            __component: 'blocks.product-carousel',
            heading: 'Featured Fleet Assets',
            subheading: 'Selected flagship hardware available for immediate binding quotation or deposit reservation.',
            onlyFeatured: true,
          },
          {
            __component: 'blocks.cta',
            heading: 'Need custom fleet specifications or multi-unit charter terms?',
            body: 'Submit a direct technical dossier request on any asset page or compare up to three platforms side-by-side before placing a reservation deposit.',
            buttonLabel: 'Open Side-by-Side Matrix',
            buttonHref: '/compare',
          },
        ],
        seo: {
          metaTitle: 'HaathiShop | Planes, Cranes, Submersibles & Marine Storefront'.slice(0, 70),
          metaDescription:
            'Browse 17 heavy-industry assets across 8 categories with Strapi 5 dynamic zones, Next.js App Router ISR, and Stripe deposit reservations.'.slice(0, 158),
        },
      },
    });
    await strapi.documents('api::homepage.homepage').publish({
      documentId: createdHome.documentId,
    });
  }

  strapi.log.info('[Seed] HaathiShop catalog seeding completed.');
}
