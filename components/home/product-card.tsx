"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ColorTintedImage } from "@/components/ui/color-tinted-image";
import { Swatch } from "@/components/ui/swatch";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/cart-context";
import { formatPrice, cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { variantsForFitment, type FitmentSelection } from "@/lib/fitment/data";
import type { Product } from "@/lib/commerce/types";

export function ProductCard({
  product,
  highlighted = false,
  fitment,
}: {
  product: Product;
  highlighted?: boolean;
  fitment?: FitmentSelection;
}) {
  const { t } = useLanguage();

  const availableVariants = useMemo(
    () => (fitment ? variantsForFitment(product, fitment) : product.variants),
    [product, fitment],
  );

  const [variantId, setVariantId] = useState(availableVariants[0]?.id);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const { addItem } = useCart();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!availableVariants.some((v) => v.id === variantId)) {
      setVariantId(availableVariants[0]?.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableVariants]);

  const variant =
    availableVariants.find((v) => v.id === (previewId ?? variantId)) ?? availableVariants[0] ?? product.variants[0];

  // This product has no vehicle-specific photography for the matched fitment —
  // it's using the generic category stock photo. Surface that explicitly
  // instead of letting it silently pass as a vehicle-matched image.
  const isGenericFallbackImage = Boolean(fitment?.make) && !product.vehicleType;

  useEffect(() => {
    if (isGenericFallbackImage && process.env.NODE_ENV !== "production") {
      console.warn(
        `[ProductCard] No vehicle-specific image for "${product.title}" under fitment ${fitment?.make} ${fitment?.model ?? ""} ${fitment?.year ?? ""}. Falling back to default product image.`,
      );
    }
  }, [isGenericFallbackImage, product.title, fitment?.make, fitment?.model, fitment?.year]);

  return (
    <div
      ref={cardRef}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface-raised transition-shadow",
        highlighted && "ring-2 ring-accent-500 ring-offset-2 ring-offset-background",
      )}
    >
      <Link href={`/product/${product.slug}`} className="relative block aspect-square bg-surface">
        <ColorTintedImage
          src={product.baseImage}
          alt={`${product.title} in ${variant.colorName}`}
          colorHex={variant.colorHex}
          finish={variant.finish}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        {isGenericFallbackImage && (
          <Badge className="absolute left-2 top-2 bg-surface-raised/90 backdrop-blur-sm">
            {t("productCard.genericImage")}
          </Badge>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-sm font-medium leading-snug">
          <Link href={`/product/${product.slug}`} className="hover:text-accent-500">
            {product.title}
          </Link>
        </h3>
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} className="text-xs" />

        <div
          role="radiogroup"
          aria-label={t("productCard.finishAndColorFor", { title: product.title })}
          className="flex flex-wrap gap-1.5 pt-1"
          onMouseLeave={() => setPreviewId(null)}
        >
          {availableVariants.map((v) => (
            <span key={v.id} onMouseEnter={() => setPreviewId(v.id)}>
              <Swatch
                colorHex={v.colorHex}
                finish={v.finish}
                label={`${v.colorName}, ${t(`finishes.${v.finish}`)}`}
                selected={v.id === variantId}
                size="sm"
                onSelect={() => setVariantId(v.id)}
              />
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-medium">{formatPrice(product.basePrice)}</span>
          <Button
            size="sm"
            variant="secondary"
            className="h-11 sm:h-9"
            onClick={() => addItem(product, variant)}
          >
            {t("productCard.quickAdd")}
          </Button>
        </div>
      </div>
    </div>
  );
}
