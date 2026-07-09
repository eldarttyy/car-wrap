"use client";

import { ProductCard } from "@/components/home/product-card";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeProduct } from "@/lib/i18n/localize";
import type { Product } from "@/lib/commerce/types";

export function RelatedProducts({ products }: { products: Product[] }) {
  const { language, t } = useLanguage();
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-20 border-t border-border pt-12">
      <h2 id="related-heading" className="font-display text-3xl tracking-wide">
        {t("related.heading")}
      </h2>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={localizeProduct(product, language)} />
        ))}
      </div>
    </section>
  );
}
