"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/cart-context";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import type { Product, ProductVariant } from "@/lib/commerce/types";

export function StickyMobileCta({
  product,
  variant,
  quantity,
  targetRef,
}: {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  targetRef: RefObject<HTMLButtonElement | null>;
}) {
  const [visible, setVisible] = useState(false);
  const { addItem } = useCart();
  const { t } = useLanguage();

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [targetRef]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-raised p-3 shadow-lg lg:hidden"
          style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.title}</p>
              <p className="text-sm text-foreground-muted">
                {variant.colorName} · {formatPrice(product.basePrice * quantity)}
              </p>
            </div>
            <Button variant="primary" onClick={() => addItem(product, variant, quantity)}>
              {t("productDetail.addToCartShort")}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
