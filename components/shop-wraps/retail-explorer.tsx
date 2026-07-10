"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RetailProductCard } from "./retail-product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { FilterPills, type PillOption } from "@/components/ui/filter-pills";
import { NumberRoll } from "@/components/ui/number-roll";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useLanguage } from "@/lib/i18n/language-context";
import { pluralize } from "@/lib/i18n/plural";
import type { FinishKey } from "@/lib/commerce/types";
import type { RetailProduct } from "@/lib/retail";

const SKELETON_COUNT = 8;

const FINISH_VALUES: FinishKey[] = ["gloss", "matte", "satin", "chrome", "carbon", "colorShift"];

function RetailCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface-raised">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}

/** `products === null` means the catalog is still loading. */
export function RetailExplorer({ products }: { products: RetailProduct[] | null }) {
  const { language, t } = useLanguage();
  const [finish, setFinish] = useState("all");
  const [brand, setBrand] = useState("all");

  const loading = products === null;

  const finishOptions: PillOption[] = [
    { value: "all", label: t("shopWraps.allFinishes") },
    ...FINISH_VALUES.map((value) => ({ value, label: t(`finishes.${value}`) })),
  ];

  const brandOptions: PillOption[] = useMemo(() => {
    const brands = Array.from(new Set((products ?? []).map((p) => p.brand))).sort();
    return [
      { value: "all", label: t("shopWraps.allBrands") },
      ...brands.map((value) => ({ value, label: value })),
    ];
  }, [products, t]);

  const filtered = useMemo(
    () =>
      (products ?? []).filter(
        (p) => (finish === "all" || p.finish === finish) && (brand === "all" || p.brand === brand),
      ),
    [products, finish, brand],
  );

  const reduceMotion = useMemo(() => prefersReducedMotion(), []);
  const wrapWord = pluralize(filtered.length, language, {
    en: ["wrap", "wraps"],
    ru: ["плёнка", "плёнки", "плёнок"],
  });

  return (
    <div>
      <p className="mb-6 text-sm text-foreground-muted">
        <NumberRoll value={loading ? 0 : filtered.length} />{" "}
        {t("shopWraps.wrapsFromRetailers", { wrapWord })}
      </p>

      <FilterPills
        options={finishOptions}
        value={finish}
        onChange={setFinish}
        layoutId="shop-wraps-finish-pills"
        className="mb-3"
      />
      {brandOptions.length > 1 && (
        <FilterPills
          options={brandOptions}
          value={brand}
          onChange={setBrand}
          layoutId="shop-wraps-brand-pills"
          className="mb-8"
        />
      )}

      <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: SKELETON_COUNT }).map((_, i) => <RetailCardSkeleton key={i} />)
          : filtered.map((product, i) => (
              <motion.div
                key={product.id}
                initial={reduceMotion ? undefined : { opacity: 0, y: 24 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.4, delay: (i % 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}
              >
                <RetailProductCard product={product} />
              </motion.div>
            ))}
      </motion.div>

      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-foreground-muted">{t("shopWraps.noMatches")}</p>
          <Button
            variant="secondary"
            onClick={() => {
              setFinish("all");
              setBrand("all");
            }}
          >
            {t("shopWraps.clearFilters")}
          </Button>
        </div>
      )}
    </div>
  );
}
