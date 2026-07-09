"use client";

import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeCategory, localizeProduct } from "@/lib/i18n/localize";
import type { CategoryCardContent } from "@/lib/cms/types";
import type { Product } from "@/lib/commerce/types";

export function LocalizedBreadcrumbs({
  product,
  categoryCard,
}: {
  product: Product;
  categoryCard?: CategoryCardContent;
}) {
  const { language, t } = useLanguage();
  const localizedProduct = localizeProduct(product, language);
  const localizedCategory = categoryCard ? localizeCategory(categoryCard, language) : undefined;

  return (
    <Breadcrumbs
      items={[
        { label: t("common.home"), href: "/" },
        ...(localizedCategory
          ? [{ label: localizedCategory.label, href: `/?category=${product.category}#catalog` }]
          : []),
        { label: localizedProduct.title },
      ]}
    />
  );
}
