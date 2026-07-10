"use client";

import { BadgeCheck, ExternalLink } from "lucide-react";
import { CatalogProductImage } from "./catalog-product-image";
import { categoryPath } from "./search-result-card";
import { Drawer } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatPrice, cn } from "@/lib/utils";
import { RETAILER_NAMES, type CatalogProduct } from "@/lib/retail";

/**
 * Price-comparison view for one product: every seller's listed price with a
 * Buy link straight to that seller's page. `product === null` keeps it closed.
 */
export function ComparePricesDrawer({
  product,
  pricesVerifiedAt,
  onClose,
}: {
  product: CatalogProduct | null;
  pricesVerifiedAt: string;
  onClose: () => void;
}) {
  const { language, t } = useLanguage();

  const verifiedDate = new Date(`${pricesVerifiedAt}T00:00:00`).toLocaleDateString(
    language === "ru" ? "ru-RU" : "en-US",
    { year: "numeric", month: "long", day: "numeric" },
  );

  return (
    <Drawer open={product !== null} onClose={onClose} title={t("searchResults.compareTitle")}>
      {product && (
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-4 border-b border-border p-5">
            <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface">
              <CatalogProductImage
                product={product}
                alt={t("searchResults.previewAlt", { title: product.title })}
                className="h-full w-full"
              />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
                {product.brand}
              </p>
              <h3 className="mt-1 text-sm font-medium leading-snug">{product.title}</h3>
              <p className="mt-1 text-xs capitalize text-foreground-muted">
                {categoryPath(product, t).join(" › ")}
              </p>
            </div>
          </div>

          <ul className="flex-1 space-y-3 overflow-y-auto p-5">
            {[...product.offers]
              .sort((a, b) => a.priceCents - b.priceCents)
              .map((offer, index) => {
                const retailerName = RETAILER_NAMES[offer.retailer];
                return (
                  <li
                    key={offer.retailer}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-sm font-medium">
                        {retailerName}
                        {index === 0 && (
                          <Badge className="border-transparent bg-accent-500/15 text-accent-500">
                            <BadgeCheck className="mr-1 h-3 w-3" aria-hidden="true" />
                            {t("searchResults.bestPrice")}
                          </Badge>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-foreground-muted">
                        {offer.size ?? product.size}
                      </p>
                      <p className="mt-1 text-base font-medium">{formatPrice(offer.priceCents)}</p>
                    </div>
                    <a
                      href={offer.url}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className={cn(buttonVariants({ size: "sm" }), "shrink-0")}
                    >
                      {t("searchResults.buyAt", { retailer: retailerName })}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
          </ul>

          <div className="border-t border-border p-5">
            <p className="text-xs text-foreground-muted">
              {t("searchResults.pricesVerified", { date: verifiedDate })} ·{" "}
              {t("searchResults.buyNote")}
            </p>
          </div>
        </div>
      )}
    </Drawer>
  );
}
