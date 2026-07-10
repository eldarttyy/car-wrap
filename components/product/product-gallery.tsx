"use client";

import Image from "next/image";
import { CompareSlider } from "@/components/ui/compare-slider";
import { ColorTintedImage } from "@/components/ui/color-tinted-image";
import { RecoloredVehicleImage } from "@/components/ui/recolored-vehicle-image";
import { Swatch } from "@/components/ui/swatch";
import { getVehicleMask } from "@/lib/vehicle-photos";
import { useLanguage } from "@/lib/i18n/language-context";
import type { Product, ProductVariant } from "@/lib/commerce/types";

export function ProductGallery({
  product,
  variant,
  onSelectVariant,
}: {
  product: Product;
  variant: ProductVariant;
  onSelectVariant: (variant: ProductVariant) => void;
}) {
  const { t } = useLanguage();
  return (
    <div>
      {product.beforeAfter ? (
        <CompareSlider
          label={product.title}
          className="lg:h-[28rem] lg:aspect-auto"
          before={
            <div className="relative h-full w-full">
              <Image
                src={product.baseImage}
                alt={`Stock ${product.title}`}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-contain"
              />
            </div>
          }
          after={
            getVehicleMask(product.baseImage) ? (
              <RecoloredVehicleImage
                src={product.baseImage}
                maskSrc={getVehicleMask(product.baseImage)!}
                colorHex={variant.colorHex}
                alt={`${product.title} in ${variant.colorName}`}
                className="h-full w-full"
              />
            ) : (
              <ColorTintedImage
                src={product.baseImage}
                alt={`${product.title} in ${variant.colorName}`}
                colorHex={variant.colorHex}
                finish={variant.finish}
                priority
                className="h-full w-full"
              />
            )
          }
        />
      ) : (
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-surface lg:aspect-auto lg:h-[28rem]">
          <ColorTintedImage
            src={product.baseImage}
            alt={`${product.title} in ${variant.colorName}`}
            colorHex={variant.colorHex}
            finish={variant.finish}
            priority
            className="h-full w-full"
          />
        </div>
      )}

      <div
        role="radiogroup"
        aria-label={t("productDetail.finishAndColor")}
        className="mt-5 flex flex-wrap gap-3"
      >
        {product.variants.map((v) => (
          <Swatch
            key={v.id}
            colorHex={v.colorHex}
            finish={v.finish}
            label={`${v.colorName}, ${t(`finishes.${v.finish}`)}`}
            selected={v.id === variant.id}
            size="lg"
            onSelect={() => onSelectVariant(v)}
          />
        ))}
      </div>
    </div>
  );
}
