"use client";

import { Bookmark, Check, ExternalLink } from "lucide-react";
import { RetailProductImage } from "./retail-product-image";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { Button, buttonVariants } from "@/components/ui/button";
import { useRetailPicks } from "@/lib/retail/picks-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatPrice, cn } from "@/lib/utils";
import { RETAILER_NAMES, type RetailProduct } from "@/lib/retail";

export function RetailProductCard({ product }: { product: RetailProduct }) {
  const { t } = useLanguage();
  const { isPicked, togglePick } = useRetailPicks();
  const retailerName = RETAILER_NAMES[product.retailer];
  const picked = isPicked(product.id);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface-raised transition-shadow">
      <a
        href={product.url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="relative block aspect-square bg-surface"
      >
        <RetailProductImage
          product={product}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <Badge className="absolute left-2 top-2 bg-surface-raised/90 backdrop-blur-sm">
          {retailerName}
        </Badge>
      </a>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
          {product.brand}
        </p>
        <h3 className="text-sm font-medium leading-snug">
          <a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="hover:text-accent-500"
          >
            {product.title}
          </a>
        </h3>
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} className="text-xs" />
        <p className="text-xs text-foreground-muted">
          {product.colorName} · <span className="capitalize">{t(`finishes.${product.finish}`)}</span>{" "}
          · {product.size} · {product.material}
        </p>
        <p className="text-xs leading-relaxed text-foreground-muted">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-base font-medium">{formatPrice(product.priceCents)}</span>
          <Button
            size="sm"
            variant={picked ? "outline" : "secondary"}
            className="h-11 sm:h-9"
            aria-pressed={picked}
            onClick={() => togglePick(product.id)}
          >
            {picked ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            {picked ? t("shopWraps.inShortlist") : t("shopWraps.addToShortlist")}
          </Button>
        </div>
        <a
          href={product.url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
        >
          {t("shopWraps.viewOn", { retailer: retailerName })}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
