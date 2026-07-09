"use client";

import type { RefObject } from "react";
import { Shield, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { useCart } from "@/lib/cart/cart-context";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import type { FitmentRule, Product, ProductVariant } from "@/lib/commerce/types";

function formatFitment(fitment: FitmentRule[] | null): string | null {
  if (!fitment || fitment.length === 0) return null;
  return fitment
    .map((rule) => `${rule.make} ${rule.models.join("/")} (${rule.yearStart}–${rule.yearEnd})`)
    .join("; ");
}

export function ProductInfo({
  product,
  variant,
  quantity,
  onQuantityChange,
  addToCartRef,
}: {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  addToCartRef?: RefObject<HTMLButtonElement | null>;
}) {
  const { addItem } = useCart();
  const { t } = useLanguage();
  const fitmentText = formatFitment(product.fitment);

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wide sm:text-4xl">{product.title}</h1>

      <a href="#reviews" className="mt-2 inline-block">
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
      </a>

      <p className="mt-4 text-2xl font-medium">{formatPrice(product.basePrice)}</p>

      {fitmentText && (
        <p className="mt-2 inline-flex rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground-muted">
          {t("productDetail.fits", { fitment: fitmentText })}
        </p>
      )}

      <p className="mt-5 text-foreground-muted">{product.description}</p>

      <p className="mt-5 text-sm">
        {variant.colorName} · <span className="capitalize">{t(`finishes.${variant.finish}`)}</span>
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <QuantityStepper
          value={quantity}
          onChange={onQuantityChange}
          label={t("productDetail.quantityFor", { title: product.title })}
          size="md"
        />
        <Button
          ref={addToCartRef}
          variant="primary"
          size="lg"
          magnetic
          className="flex-1"
          onClick={() => addItem(product, variant, quantity)}
        >
          {t("productDetail.addToCart", { price: formatPrice(product.basePrice * quantity) })}
        </Button>
      </div>

      <ul className="mt-8 space-y-2 border-t border-border pt-6 text-sm">
        {product.highlights.map((highlight) => (
          <li key={highlight} className="flex gap-2 text-foreground-muted">
            <span aria-hidden="true" className="text-accent-500">
              ✓
            </span>
            {highlight}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center gap-5 text-sm text-foreground-muted">
        <span className="flex items-center gap-1.5">
          <Truck className="h-4 w-4" /> {t("productDetail.freeShipping")}
        </span>
        <span className="flex items-center gap-1.5">
          <Shield className="h-4 w-4" /> {t("productDetail.warranty")}
        </span>
      </div>
    </div>
  );
}
