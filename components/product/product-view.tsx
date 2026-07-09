"use client";

import { motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { ProductGallery } from "./product-gallery";
import { ProductInfo } from "./product-info";
import { StickyMobileCta } from "./sticky-mobile-cta";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeProduct } from "@/lib/i18n/localize";
import type { Product, ProductVariant } from "@/lib/commerce/types";

export function ProductView({ product: rawProduct }: { product: Product }) {
  const { language } = useLanguage();
  const product = useMemo(() => localizeProduct(rawProduct, language), [rawProduct, language]);
  const [variantId, setVariantId] = useState(product.variants[0]?.id);
  const variant: ProductVariant =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const [quantity, setQuantity] = useState(1);
  const addToCartRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="grid gap-10 lg:grid-cols-2"
      >
        <ProductGallery
          product={product}
          variant={variant}
          onSelectVariant={(v) => setVariantId(v.id)}
        />
        <ProductInfo
          product={product}
          variant={variant}
          quantity={quantity}
          onQuantityChange={setQuantity}
          addToCartRef={addToCartRef}
        />
      </motion.div>

      <StickyMobileCta product={product} variant={variant} quantity={quantity} targetRef={addToCartRef} />
    </>
  );
}
