import type { Schema, Struct } from '@strapi/strapi';

export interface BlocksCategoryGrid extends Struct.ComponentSchema {
  collectionName: 'components_blocks_category_grids';
  info: {
    displayName: 'Category Grid';
    icon: 'grid';
  };
  attributes: {
    heading: Schema.Attribute.String & Schema.Attribute.Required;
    maxItems: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<8>;
    subheading: Schema.Attribute.Text;
  };
}

export interface BlocksCta extends Struct.ComponentSchema {
  collectionName: 'components_blocks_ctas';
  info: {
    displayName: 'CTA';
    icon: 'cursor';
  };
  attributes: {
    body: Schema.Attribute.Text;
    buttonHref: Schema.Attribute.String & Schema.Attribute.Required;
    buttonLabel: Schema.Attribute.String & Schema.Attribute.Required;
    heading: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksHero extends Struct.ComponentSchema {
  collectionName: 'components_blocks_heroes';
  info: {
    displayName: 'Hero';
    icon: 'landscape';
  };
  attributes: {
    backgroundImage: Schema.Attribute.Media<'images'>;
    eyebrow: Schema.Attribute.String;
    headline: Schema.Attribute.String & Schema.Attribute.Required;
    primaryCtaHref: Schema.Attribute.String;
    primaryCtaLabel: Schema.Attribute.String;
    secondaryCtaHref: Schema.Attribute.String;
    secondaryCtaLabel: Schema.Attribute.String;
    subheadline: Schema.Attribute.Text;
  };
}

export interface BlocksProductCarousel extends Struct.ComponentSchema {
  collectionName: 'components_blocks_product_carousels';
  info: {
    displayName: 'Product Carousel';
    icon: 'apps';
  };
  attributes: {
    heading: Schema.Attribute.String & Schema.Attribute.Required;
    onlyFeatured: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    subheading: Schema.Attribute.Text;
  };
}

export interface BlocksStats extends Struct.ComponentSchema {
  collectionName: 'components_blocks_stats';
  info: {
    displayName: 'Stats';
    icon: 'chartCircle';
  };
  attributes: {
    heading: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.stat-item', true>;
  };
}

export interface SharedCurrencyRate extends Struct.ComponentSchema {
  collectionName: 'components_shared_currency_rates';
  info: {
    displayName: 'Currency Rate';
    icon: 'priceTag';
  };
  attributes: {
    code: Schema.Attribute.Enumeration<['USD', 'INR', 'EUR']> & Schema.Attribute.Required;
    rateFromUsd: Schema.Attribute.Decimal & Schema.Attribute.Required;
    symbol: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedNavLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_nav_links';
  info: {
    displayName: 'Nav Link';
    icon: 'link';
  };
  attributes: {
    href: Schema.Attribute.String & Schema.Attribute.Required;
    isExternal: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedOrderItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_order_items';
  info: {
    displayName: 'Order Item';
    icon: 'shoppingCart';
  };
  attributes: {
    depositUsd: Schema.Attribute.Integer & Schema.Attribute.Required;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    productDocumentId: Schema.Attribute.String & Schema.Attribute.Required;
    qty: Schema.Attribute.Integer & Schema.Attribute.Required & Schema.Attribute.DefaultTo<1>;
    slug: Schema.Attribute.String & Schema.Attribute.Required;
    unitPriceUsd: Schema.Attribute.Integer & Schema.Attribute.Required;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    displayName: 'SEO';
    icon: 'search';
  };
  attributes: {
    canonicalUrl: Schema.Attribute.String;
    keywords: Schema.Attribute.String;
    metaDescription: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 70;
      }>;
    ogImage: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedSpecRow extends Struct.ComponentSchema {
  collectionName: 'components_shared_spec_rows';
  info: {
    displayName: 'Spec Row';
    icon: 'bulletList';
  };
  attributes: {
    group: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'General'>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    unit: Schema.Attribute.String;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedStatItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_stat_items';
  info: {
    displayName: 'Stat Item';
    icon: 'chartBubble';
  };
  attributes: {
    detail: Schema.Attribute.String;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'blocks.category-grid': BlocksCategoryGrid;
      'blocks.cta': BlocksCta;
      'blocks.hero': BlocksHero;
      'blocks.product-carousel': BlocksProductCarousel;
      'blocks.stats': BlocksStats;
      'shared.currency-rate': SharedCurrencyRate;
      'shared.nav-link': SharedNavLink;
      'shared.order-item': SharedOrderItem;
      'shared.seo': SharedSeo;
      'shared.spec-row': SharedSpecRow;
      'shared.stat-item': SharedStatItem;
    }
  }
}
