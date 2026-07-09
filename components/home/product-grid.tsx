"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ProductCard } from "./product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { NumberRoll } from "@/components/ui/number-roll";
import { FilterPills, type PillOption } from "@/components/ui/filter-pills";
import { commerce } from "@/lib/commerce";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeProduct } from "@/lib/i18n/localize";
import { pluralize } from "@/lib/i18n/plural";
import type { Product, ProductCategory, FinishKey } from "@/lib/commerce/types";

const PAGE_SIZE = 8;

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface-raised">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}

export function ProductGrid() {
  const { language, t } = useLanguage();
  const CATEGORY_OPTIONS: PillOption[] = [
    { value: "all", label: t("productGrid.categories.all") },
    { value: "car", label: t("productGrid.categories.car") },
    { value: "truck", label: t("productGrid.categories.truck") },
    { value: "suv-van", label: t("productGrid.categories.suv-van") },
    { value: "motorcycle", label: t("productGrid.categories.motorcycle") },
    { value: "boat", label: t("productGrid.categories.boat") },
    { value: "tint", label: t("productGrid.categories.tint") },
    { value: "tools", label: t("productGrid.categories.tools") },
  ];
  const searchParams = useSearchParams();
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const highlightRef = useRef<HTMLDivElement>(null);
  const hasScrolled = useRef(false);

  const urlCategory = searchParams.get("category") as ProductCategory | null;
  const finish = searchParams.get("finish") as FinishKey | null;
  const colorHex = searchParams.get("color");
  const make = searchParams.get("make") ?? undefined;
  const model = searchParams.get("model") ?? undefined;
  const year = searchParams.get("year");
  const q = searchParams.get("q");

  useEffect(() => {
    if (urlCategory) setCategory(urlCategory);
  }, [urlCategory]);

  const effectiveCategory = urlCategory ?? category;

  const query = useMemo(
    () => ({
      category: (effectiveCategory as ProductCategory | "all") ?? "all",
      finish: finish ?? undefined,
      colorHex: colorHex ?? undefined,
      fitment: make ? { make, model, year: year ? Number(year) : undefined } : undefined,
      page: 1,
      pageSize: PAGE_SIZE,
    }),
    [effectiveCategory, finish, colorHex, make, model, year],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setPage(1);
    const timer = setTimeout(async () => {
      const result = await commerce.listProducts(query);
      if (!cancelled) {
        setItems(result.items);
        setTotal(result.total);
        setLoading(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(query)]);

  useEffect(() => {
    if (q && items.length > 0 && !hasScrolled.current) {
      const match = items.find((p) => p.slug === q);
      if (match) {
        hasScrolled.current = true;
        requestAnimationFrame(() => {
          highlightRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    }
  }, [q, items]);

  const loadMore = async () => {
    setLoadingMore(true);
    const next = page + 1;
    const result = await commerce.listProducts({ ...query, page: next });
    setItems((prev) => [...prev, ...result.items]);
    setPage(next);
    setLoadingMore(false);
  };

  const hasMore = items.length < total;
  const reduceMotion = useMemo(() => prefersReducedMotion(), []);
  const localizedItems = useMemo(
    () => items.map((product) => localizeProduct(product, language)),
    [items, language],
  );
  const kitWord = pluralize(total, language, { en: ["kit", "kits"], ru: ["набор", "набора", "наборов"] });

  return (
    <section id="catalog" aria-labelledby="catalog-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="catalog-heading" className="font-display text-4xl tracking-wide sm:text-5xl">
            {t("productGrid.heading")}
          </h2>
          <p className="mt-2 text-sm text-foreground-muted">
            <NumberRoll value={loading ? 0 : total} /> {t("productGrid.kitsAvailable", { kitWord })}
          </p>
        </div>
      </div>

      <FilterPills
        options={CATEGORY_OPTIONS}
        value={effectiveCategory}
        onChange={setCategory}
        layoutId="catalog-pills"
        className="mb-8"
      />

      <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: PAGE_SIZE }).map((_, i) => <ProductCardSkeleton key={i} />)
          : localizedItems.map((product, i) => (
              <motion.div
                key={product.id}
                ref={product.slug === q ? highlightRef : undefined}
                initial={reduceMotion ? undefined : { opacity: 0, y: 24 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.4, delay: (i % PAGE_SIZE) * 0.04, ease: [0.16, 1, 0.3, 1] }}
              >
                <ProductCard product={product} highlighted={product.slug === q} fitment={query.fitment} />
              </motion.div>
            ))}
      </motion.div>

      {!loading && items.length === 0 && (
        <p className="py-16 text-center text-foreground-muted">{t("productGrid.noMatches")}</p>
      )}

      {!loading && hasMore && (
        <div className="mt-10 flex justify-center">
          <Button variant="secondary" size="lg" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? t("productGrid.loadingMore") : t("productGrid.loadMore")}
          </Button>
        </div>
      )}
    </section>
  );
}
