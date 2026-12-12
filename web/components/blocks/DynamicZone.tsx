import type { Category, CurrencyRate, HomepageSection, Product } from '@/lib/strapi/types';
import { CategoryGridBlock } from './CategoryGridBlock';
import { CtaBlock } from './CtaBlock';
import { HeroBlock } from './HeroBlock';
import { ProductCarouselBlock } from './ProductCarouselBlock';
import { StatsBlock } from './StatsBlock';

export function DynamicZone({
  sections,
  categories,
  products,
  rates,
}: {
  sections: readonly HomepageSection[];
  categories: readonly Category[];
  products: readonly Product[];
  rates?: readonly CurrencyRate[];
}) {
  return (
    <div className="space-y-14">
      {sections.map((section, idx) => {
        const key = `${section.__component}-${section.id ?? idx}`;
        switch (section.__component) {
          case 'blocks.hero':
            return <HeroBlock key={key} section={section} />;
          case 'blocks.stats':
            return <StatsBlock key={key} section={section} />;
          case 'blocks.category-grid':
            return <CategoryGridBlock key={key} section={section} categories={categories} />;
          case 'blocks.product-carousel':
            return (
              <ProductCarouselBlock
                key={key}
                section={section}
                products={products}
                rates={rates}
              />
            );
          case 'blocks.cta':
            return <CtaBlock key={key} section={section} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
