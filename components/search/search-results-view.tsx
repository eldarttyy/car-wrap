"use client";

import { Search } from "lucide-react";
import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SearchResultCard } from "./search-result-card";
import { ComparePricesDrawer } from "./compare-prices-drawer";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterPills, type PillOption } from "@/components/ui/filter-pills";
import { NumberRoll } from "@/components/ui/number-roll";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useLanguage } from "@/lib/i18n/language-context";
import { pluralize } from "@/lib/i18n/plural";
import {
  bestPriceCents,
  catalogCategoryKey,
  searchCatalog,
  type CatalogCategoryKey,
  type CatalogHit,
} from "@/lib/search/catalog-search";
import { retail, TINT_PERCENTS, type CatalogProduct, type CompareCatalog } from "@/lib/retail";
import type { FinishKey } from "@/lib/commerce/types";

const SKELETON_COUNT = 8;
const FINISH_VALUES: FinishKey[] = ["gloss", "matte", "satin", "chrome", "carbon", "colorShift"];
const TINT_TECH_VALUES = ["ceramic", "carbonTint", "dyed"] as const;

/** Canonical section order; sections with better matches float above it. */
const CATEGORY_ORDER: CatalogCategoryKey[] = [
  ...FINISH_VALUES.map((finish) => `wrap.${finish}` as const),
  ...TINT_TECH_VALUES.map((tech) => `tint.${tech}` as const),
];

const PRICE_BUCKETS: { value: string; min: number; max: number }[] = [
  { value: "under25", min: 0, max: 2500 },
  { value: "25to100", min: 2500, max: 10000 },
  { value: "100to200", min: 10000, max: 20000 },
  { value: "over200", min: 20000, max: Infinity },
];

function ResultCardSkeleton() {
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

export function SearchResultsView({ initialQuery }: { initialQuery: string }) {
  const { language, t } = useLanguage();
  const router = useRouter();

  const [catalog, setCatalog] = useState<CompareCatalog | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [material, setMaterial] = useState("all");
  const [finish, setFinish] = useState("all");
  const [shade, setShade] = useState("all");
  const [brand, setBrand] = useState("all");
  const [price, setPrice] = useState("all");
  const [compared, setCompared] = useState<CatalogProduct | null>(null);

  const load = useCallback(() => {
    setError(false);
    setCatalog(null);
    let cancelled = false;
    retail
      .listCatalog()
      .then((data) => {
        if (!cancelled) setCatalog(data);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => load(), [load]);

  const loading = catalog === null && !error;
  const products = useMemo(() => catalog?.products ?? [], [catalog]);

  const brandOptions: PillOption[] = useMemo(() => {
    const brands = Array.from(new Set(products.map((p) => p.brand))).sort();
    return [
      { value: "all", label: t("searchResults.allBrands") },
      ...brands.map((value) => ({ value, label: value })),
    ];
  }, [products, t]);

  const materialOptions: PillOption[] = [
    { value: "all", label: t("searchResults.allMaterials") },
    { value: "wrap", label: t("searchResults.wraps") },
    { value: "tint", label: t("searchResults.tint") },
  ];

  const finishOptions: PillOption[] = [
    { value: "all", label: t("searchResults.allFinishes") },
    ...FINISH_VALUES.map((value) => ({ value, label: t(`finishes.${value}`) })),
  ];

  const shadeOptions: PillOption[] = [
    { value: "all", label: t("searchResults.allShades") },
    ...TINT_PERCENTS.map((percent) => ({ value: String(percent), label: `${percent}%` })),
  ];

  const priceOptions: PillOption[] = [
    { value: "all", label: t("searchResults.allPrices") },
    { value: "under25", label: t("searchResults.priceUnder25") },
    { value: "25to100", label: t("searchResults.price25to100") },
    { value: "100to200", label: t("searchResults.price100to200") },
    { value: "over200", label: t("searchResults.priceOver200") },
  ];

  const clearFilters = useCallback(() => {
    setMaterial("all");
    setFinish("all");
    setShade("all");
    setBrand("all");
    setPrice("all");
  }, []);

  // Choosing a material hides the other material's sub-filter; drop its value too.
  const onMaterialChange = (value: string) => {
    setMaterial(value);
    if (value === "wrap") setShade("all");
    if (value === "tint") setFinish("all");
  };

  const hits = useMemo(() => searchCatalog(query, products), [query, products]);

  const filtered = useMemo(
    () =>
      hits.filter(({ product }) => {
        if (material !== "all" && product.material !== material) return false;
        if (finish !== "all" && (product.material !== "wrap" || product.finish !== finish))
          return false;
        if (shade !== "all" && (product.material !== "tint" || product.tintPercent !== Number(shade)))
          return false;
        if (brand !== "all" && product.brand !== brand) return false;
        if (price !== "all") {
          const bucket = PRICE_BUCKETS.find((b) => b.value === price);
          const cents = bestPriceCents(product);
          if (bucket && (cents < bucket.min || cents >= bucket.max)) return false;
        }
        return true;
      }),
    [hits, material, finish, shade, brand, price],
  );

  const groups = useMemo(() => {
    const map = new Map<CatalogCategoryKey, CatalogHit[]>();
    for (const hit of filtered) {
      const key = catalogCategoryKey(hit.product);
      const list = map.get(key);
      if (list) list.push(hit);
      else map.set(key, [hit]);
    }
    for (const [key, list] of map) {
      if (key.startsWith("tint.")) {
        list.sort(
          (a, b) =>
            (a.product.tintPercent ?? 0) - (b.product.tintPercent ?? 0) || b.score - a.score,
        );
      } else {
        list.sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);
      }
    }
    return Array.from(map.entries()).sort(([keyA, listA], [keyB, listB]) => {
      const bestA = Math.max(...listA.map((hit) => hit.score));
      const bestB = Math.max(...listB.map((hit) => hit.score));
      if (bestA !== bestB) return bestB - bestA;
      return CATEGORY_ORDER.indexOf(keyA) - CATEGORY_ORDER.indexOf(keyB);
    });
  }, [filtered]);

  const groupLabel = (key: CatalogCategoryKey): string => {
    const [materialKey, sub] = key.split(".") as ["wrap" | "tint", string];
    const root = materialKey === "wrap" ? t("searchResults.wraps") : t("searchResults.tint");
    const leaf =
      materialKey === "wrap"
        ? t(`finishes.${sub as FinishKey}`)
        : t(`tintTech.${sub as (typeof TINT_TECH_VALUES)[number]}`);
    return `${root} › ${leaf}`;
  };

  const reduceMotion = useMemo(() => prefersReducedMotion(), []);
  const resultWord = pluralize(filtered.length, language, {
    en: ["result", "results"],
    ru: ["результат", "результата", "результатов"],
  });
  const trimmedQuery = query.trim();
  const filtersActive =
    material !== "all" || finish !== "all" || shade !== "all" || brand !== "all" || price !== "all";

  return (
    <>
      <section
        aria-labelledby="search-results-heading"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <Breadcrumbs
          items={[{ label: t("common.home"), href: "/" }, { label: t("searchResults.heading") }]}
        />

        <header className="mt-8 mb-8 max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-500 sm:text-sm">
            {t("searchResults.eyebrow")}
          </p>
          <h1
            id="search-results-heading"
            className="mt-3 font-display text-4xl uppercase tracking-wide sm:text-6xl"
          >
            {trimmedQuery
              ? t("searchResults.headingFor", { query: trimmedQuery })
              : t("searchResults.heading")}
          </h1>
          <p className="mt-4 text-base text-foreground-muted sm:text-lg">
            {t("searchResults.subheading")}
          </p>
          <p className="mt-2 text-xs text-foreground-muted">{t("searchResults.disclaimer")}</p>
        </header>

        <form
          role="search"
          className="mb-8 flex max-w-xl items-center gap-2 rounded-full border border-border bg-surface px-4 py-3"
          onSubmit={(event) => {
            event.preventDefault();
            router.replace(
              trimmedQuery ? `/search?q=${encodeURIComponent(trimmedQuery)}` : "/search",
            );
          }}
        >
          <Search className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden="true" />
          <input
            type="search"
            aria-label={t("searchResults.searchLabel")}
            placeholder={t("searchResults.searchPlaceholder")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full bg-transparent text-sm outline-none placeholder:text-foreground-muted/70"
          />
        </form>

        {error ? (
          <div className="flex max-w-xl flex-col items-start gap-4">
            <Alert variant="danger">{t("searchResults.loadError")}</Alert>
            <Button variant="secondary" onClick={load}>
              {t("searchResults.retry")}
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-8 space-y-4">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
                  {t("searchResults.filterMaterial")}
                </p>
                <FilterPills
                  options={materialOptions}
                  value={material}
                  onChange={onMaterialChange}
                  layoutId="search-material-pills"
                />
              </div>
              {material !== "tint" && (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
                    {t("searchResults.filterFinish")}
                  </p>
                  <FilterPills
                    options={finishOptions}
                    value={finish}
                    onChange={setFinish}
                    layoutId="search-finish-pills"
                  />
                </div>
              )}
              {material !== "wrap" && (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
                    {t("searchResults.filterShade")}
                  </p>
                  <FilterPills
                    options={shadeOptions}
                    value={shade}
                    onChange={setShade}
                    layoutId="search-shade-pills"
                  />
                </div>
              )}
              {brandOptions.length > 1 && (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
                    {t("searchResults.filterBrand")}
                  </p>
                  <FilterPills
                    options={brandOptions}
                    value={brand}
                    onChange={setBrand}
                    layoutId="search-brand-pills"
                  />
                </div>
              )}
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">
                  {t("searchResults.filterPrice")}
                </p>
                <FilterPills
                  options={priceOptions}
                  value={price}
                  onChange={setPrice}
                  layoutId="search-price-pills"
                />
              </div>
            </div>

            <p className="mb-6 text-sm text-foreground-muted" aria-live="polite">
              <NumberRoll value={loading ? 0 : filtered.length} /> {resultWord}
            </p>

            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                  <ResultCardSkeleton key={i} />
                ))}
              </div>
            ) : groups.length > 0 ? (
              <div className="space-y-12">
                {groups.map(([key, list]) => (
                  <section key={key} aria-label={groupLabel(key)}>
                    <div className="mb-4 flex items-baseline gap-3">
                      <h2 className="font-display text-xl uppercase tracking-wide sm:text-2xl">
                        <span className="capitalize">{groupLabel(key)}</span>
                      </h2>
                      <span className="text-sm text-foreground-muted">{list.length}</span>
                    </div>
                    <motion.div
                      layout
                      className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                    >
                      {list.map(({ product }, i) => (
                        <motion.div
                          key={product.id}
                          initial={reduceMotion ? undefined : { opacity: 0, y: 24 }}
                          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-10%" }}
                          transition={{
                            duration: 0.4,
                            delay: (i % 8) * 0.04,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <SearchResultCard product={product} onCompare={setCompared} />
                        </motion.div>
                      ))}
                    </motion.div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-16 text-center">
                <p className="text-foreground-muted">
                  {trimmedQuery && !filtersActive
                    ? t("searchResults.noResults", { query: trimmedQuery })
                    : t("searchResults.noFilterMatches")}
                </p>
                <p className="max-w-md text-sm text-foreground-muted">
                  {t("searchResults.noResultsHint")}
                </p>
                <div className="flex gap-3">
                  {filtersActive && (
                    <Button variant="secondary" onClick={clearFilters}>
                      {t("searchResults.clearFilters")}
                    </Button>
                  )}
                  {trimmedQuery && (
                    <Button variant="outline" onClick={() => setQuery("")}>
                      {t("searchResults.browseAll")}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <ComparePricesDrawer
        product={compared}
        pricesVerifiedAt={catalog?.pricesVerifiedAt ?? ""}
        onClose={() => setCompared(null)}
      />
    </>
  );
}
