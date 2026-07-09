"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { useCart } from "@/lib/cart/cart-context";
import { formatPrice, cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeColorName } from "@/lib/i18n/localize";

export function CartDrawer() {
  const { lines, isOpen, closeCart, updateQuantity, removeItem, subtotal } = useCart();
  const { language, t } = useLanguage();

  return (
    <Drawer
      open={isOpen}
      onClose={closeCart}
      title={lines.length ? t("cart.titleWithCount", { count: lines.length }) : t("cart.title")}
    >
      {lines.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
          <p className="text-foreground-muted">{t("cart.empty")}</p>
          <p className="text-sm text-foreground-muted">{t("cart.emptyHint")}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border px-5">
          {lines.map((line) => {
            const colorName = localizeColorName(line.variant.colorName, language);
            return (
              <li key={line.key} className="flex gap-4 py-5">
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                  <Image
                    src={line.product.baseImage}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-contain p-1"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{line.product.title}</p>
                      <p className="text-xs text-foreground-muted">
                        {colorName} · <span className="capitalize">{t(`finishes.${line.variant.finish}`)}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={t("cart.removeItem", { title: line.product.title })}
                      onClick={() => removeItem(line.key)}
                      className="-mr-1.5 -mt-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground-muted hover:bg-surface hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <QuantityStepper
                      value={line.quantity}
                      onChange={(quantity) => updateQuantity(line.key, quantity)}
                      label={t("cart.quantityFor", { title: line.product.title })}
                    />
                    <span className="text-sm font-medium">
                      {formatPrice(line.product.basePrice * line.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className={cn("mt-auto border-t border-border p-5", lines.length === 0 && "hidden")}>
        <div className="flex items-center justify-between text-sm font-medium">
          <span className="text-foreground-muted">{t("cart.subtotal")}</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <Button
          variant="primary"
          size="lg"
          disabled
          title={t("cart.checkoutTitle")}
          className="mt-4 w-full"
        >
          {t("cart.checkoutComingSoon")}
        </Button>
      </div>
    </Drawer>
  );
}
