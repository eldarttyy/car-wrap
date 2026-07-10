"use client";

import { WrapRollImage } from "@/components/shop-wraps/wrap-roll-image";
import { TintFilmImage } from "./tint-film-image";
import type { CatalogProduct } from "@/lib/retail";

/** Wraps render as a film-roll sample shot, tints as film applied to glass. */
export function CatalogProductImage({
  product,
  alt,
  className,
}: {
  product: CatalogProduct;
  alt: string;
  className?: string;
}) {
  if (product.material === "tint" && product.tintPercent !== undefined) {
    return <TintFilmImage tintPercent={product.tintPercent} alt={alt} className={className} />;
  }
  return (
    <WrapRollImage
      colorHex={product.colorHex}
      finish={product.finish ?? "gloss"}
      alt={alt}
      className={className}
    />
  );
}
