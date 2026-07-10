"use client";

import { ChevronRight, Scale } from "lucide-react";
import { CatalogProductImage } from "./catalog-product-image";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatPrice } from "@/lib/utils";
import { pluralize } from "@/lib/i18n/plural";
import { bestPriceCents } from "@/lib/search/catalog-search";
import type { CatalogProduct } from "@/lib/retail";

type Translate = ReturnType<typeof useLanguage>["t"];

/** Folder path segments for a product, e.g. ["Vinyl Wraps", "Gloss"] or ["Window Tint", "Ceramic", "35%"]. */
export function categoryPath(product: CatalogProduct, t: Translate): string[] {
  if (product.material === "wrap") {
    return [t("searchResults.wraps"), t(`finishes.${product.finish ?? "gloss"}`)];
  }
  const path = [t("searchResults.tint"), t(`tintTech.${product.tintTech ?? "dyed"}`)];
  if (product.tintPercent !== undefined) path.push(`${product.tintPercent}%`);
  return path;
}

export function SearchResultCard({
  product,
  onCompare,
}: {
  product: CatalogProduct;
  onCompare: (product: CatalogProduct) => void;
}) {
  const { language, t } = useLanguage();
  const path = categoryPath(product, t);
  const specLabel =
    product.material === "wrap"
      ? t(`finishes.${product.finish ?? "gloss"}`)
      : t(`tintTech.${product.tintTech ?? "dyed"}`);
  const sellerWord = pluralize(product.offers.length, language, {
    en: ["seller", "sellers"],
    ru: ["продавец", "продавца", "продавцов"],
  });

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface-raised transition-shadow">
      <div className="relative block aspect-square bg-surface">
        <CatalogProductImage
          product={product}
          alt={t("searchResults.previewAlt", { title: product.title })}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <Badge
          className="absolute left-2 top-2 bg-surface-raised/90 capitalize backdrop-blur-sm"
          aria-label={t("searchResults.categoryAria", { path: path.join(" › ") })}
        >
          {path.map((segment, i) => (
            <span key={segment} className="flex items-center">
              {i > 0 && <ChevronRight className="mx-0.5 h-3 w-3 opacity-60" aria-hidden="true" />}
              {segment}
            </span>
          ))}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
          {product.brand}
        </p>
        <h3 className="text-sm font-medium leading-snug">{product.title}</h3>
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} className="text-xs" />
        <p className="text-xs text-foreground-muted">
          {product.colorName} · <span className="capitalize">{specLabel}</span> · {product.size} ·{" "}
          {product.materialSpec}
        </p>
        <p className="text-xs leading-relaxed text-foreground-muted">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-base font-medium">
            {t("searchResults.fromPrice", { price: formatPrice(bestPriceCents(product)) })}
          </span>
          <span className="text-xs text-foreground-muted">
            {product.offers.length} {sellerWord}
          </span>
        </div>
        <Button
          size="sm"
          variant="secondary"
          className="w-full"
          onClick={() => onCompare(product)}
        >
          <Scale className="h-4 w-4" aria-hidden="true" />
          {t("searchResults.comparePrices")}
        </Button>
      </div>
    </div>
  );
}
