"use client";

import { ExternalLink, X } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { WrapRollImage } from "./wrap-roll-image";
import { useRetailPicks } from "@/lib/retail/picks-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatPrice, cn } from "@/lib/utils";
import { RETAILER_NAMES, type RetailProduct } from "@/lib/retail";

export function PicksDrawer({ products }: { products: RetailProduct[] }) {
  const { ids, isOpen, closePicks, removePick, clearPicks } = useRetailPicks();
  const { t } = useLanguage();

  const picked = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is RetailProduct => p !== undefined);
  const total = picked.reduce((sum, p) => sum + p.priceCents, 0);

  return (
    <Drawer
      open={isOpen}
      onClose={closePicks}
      title={
        picked.length
          ? t("shopWraps.shortlistWithCount", { count: picked.length })
          : t("shopWraps.shortlist")
      }
    >
      {picked.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
          <p className="text-foreground-muted">{t("shopWraps.shortlistEmpty")}</p>
          <p className="text-sm text-foreground-muted">{t("shopWraps.shortlistEmptyHint")}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border px-5">
          {picked.map((product) => {
            const retailerName = RETAILER_NAMES[product.retailer];
            return (
              <li key={product.id} className="flex gap-4 py-5">
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                  <WrapRollImage
                    colorHex={product.colorHex}
                    finish={product.finish}
                    alt=""
                    className="h-full w-full"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.title}</p>
                      <p className="text-xs text-foreground-muted">
                        {product.colorName} ·{" "}
                        <span className="capitalize">{t(`finishes.${product.finish}`)}</span> ·{" "}
                        {product.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={t("shopWraps.removeFromShortlist", { title: product.title })}
                      onClick={() => removePick(product.id)}
                      className="-mr-1.5 -mt-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground-muted hover:bg-surface hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-500 hover:text-accent-600"
                    >
                      {t("shopWraps.buyOn", { retailer: retailerName })}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <span className="text-sm font-medium">{formatPrice(product.priceCents)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className={cn("mt-auto border-t border-border p-5", picked.length === 0 && "hidden")}>
        <div className="flex items-center justify-between text-sm font-medium">
          <span className="text-foreground-muted">{t("shopWraps.estimatedTotal")}</span>
          <span>{formatPrice(total)}</span>
        </div>
        <p className="mt-2 text-xs text-foreground-muted">{t("shopWraps.checkoutNote")}</p>
        <button
          type="button"
          onClick={clearPicks}
          className="mt-4 text-xs font-medium text-foreground-muted underline-offset-2 hover:text-foreground hover:underline"
        >
          {t("shopWraps.clearShortlist")}
        </button>
      </div>
    </Drawer>
  );
}
