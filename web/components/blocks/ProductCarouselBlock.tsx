import { ProductCard } from '@/components/product/ProductCard';
import type { CurrencyRate, Product, ProductCarouselSection } from '@/lib/strapi/types';

export function ProductCarouselBlock({
  section,
  products,
  rates,
}: {
  section: ProductCarouselSection;
  products: readonly Product[];
  rates?: readonly CurrencyRate[];
}) {
  const list = section.onlyFeatured ? products.filter((p) => p.featured) : products;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0f233d]">
          {section.heading}
        </h2>
        {section.subheading && (
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{section.subheading}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((product) => (
          <ProductCard key={product.documentId} product={product} rates={rates} />
        ))}
      </div>
    </section>
  );
}
