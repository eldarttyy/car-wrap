"use client";

import Image from "next/image";
import { useState } from "react";
import { WrapRollImage } from "./wrap-roll-image";
import { useLanguage } from "@/lib/i18n/language-context";
import type { RetailProduct } from "@/lib/retail";

/**
 * Shows the retailer's product photo when the catalog entry provides one
 * (host must be allowed in next.config images). Otherwise — or if the photo
 * fails to load — falls back to a drawn vinyl-roll shot in the product's
 * color and finish so the card never renders broken.
 */
export function RetailProductImage({
  product,
  className,
}: {
  product: RetailProduct;
  className?: string;
}) {
  const { t } = useLanguage();
  const [broken, setBroken] = useState(false);
  const alt = t("shopWraps.previewAlt", { color: product.colorName });

  if (product.imageUrl && !broken) {
    return (
      <div className={className} style={{ position: "relative" }}>
        <Image
          src={product.imageUrl}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-contain"
          onError={() => setBroken(true)}
        />
      </div>
    );
  }

  return (
    <WrapRollImage
      colorHex={product.colorHex}
      finish={product.finish}
      alt={alt}
      className={className}
    />
  );
}
