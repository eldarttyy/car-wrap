"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, SlidersHorizontal, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { SearchHit } from "@/lib/search/types";
import { searchVehicles } from "@/lib/vehicle-search/search";
import { vehicleCategory } from "@/lib/vehicle-search/data";
import type { PriceBand, VehicleCategory, VehicleHit } from "@/lib/vehicle-search/types";
import { BODY_STYLE_PHOTOS, bodyStyleForCategory } from "@/lib/vehicle-photos";
import { formatEstimateRange, getPriceEstimate } from "@/lib/wrap-pricing";
import { QUOTE_SERVICES } from "@/lib/validation/quote";
import { cn, formatPrice } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeProduct } from "@/lib/i18n/localize";

const CATEGORY_FILTERS: { value: VehicleCategory | "all"; labelKey: string }[] = [
  { value: "all", labelKey: "search.typeAll" },
  { value: "car", labelKey: "search.typeCars" },
  { value: "suv", labelKey: "search.typeSuvs" },
  { value: "truck", labelKey: "search.typeTrucks" },
  { value: "van", labelKey: "search.typeVans" },
];

/** Currency literals stay language-neutral, like the quote form's budget labels. */
const PRICE_FILTERS: { value: PriceBand | "any"; label?: string }[] = [
  { value: "any" },
  { value: "budget", label: "< $700" },
  { value: "mid", label: "$700–950" },
  { value: "premium", label: "$950+" },
];

export function PredictiveSearch({ className }: { className?: string } = {}) {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState<VehicleCategory | "all">("all");
  const [priceBand, setPriceBand] = useState<PriceBand | "any">("any");
  const [service, setService] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const router = useRouter();

  // Vehicle lookups scan a small local index (~400 entries, <1ms), so they run
  // synchronously on every keystroke — no debounce, no network, no reload.
  const vehicleHits = useMemo<VehicleHit[]>(
    () =>
      query.trim()
        ? searchVehicles(query, {
            limit: 5,
            filters: {
              ...(category !== "all" ? { category } : {}),
              ...(priceBand !== "any" ? { priceBand } : {}),
            },
          })
        : [],
    [query, category, priceBand],
  );

  // Product search stays debounced and lazy-loaded (it walks the whole catalog).
  useEffect(() => {
    if (!query.trim()) {
      setHits([]);
      return;
    }
    let cancelled = false;
    const handle = setTimeout(async () => {
      const { search } = await import("@/lib/search/local-provider");
      const results = await search.search(query, 5);
      if (!cancelled) setHits(results);
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query, category, priceBand]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const goToQuote = (hit: VehicleHit) => {
    const params = new URLSearchParams();
    if (hit.year) params.set("vehicleYear", String(hit.year));
    params.set("vehicleMake", hit.vehicle.make);
    params.set("vehicleModel", hit.vehicle.model);
    params.set("vehicleType", hit.vehicle.type);
    if (service) params.set("service", service);
    close();
    router.push(`/quote?${params.toString()}`);
  };

  const goToCustomQuote = () => {
    close();
    router.push(service ? `/quote?service=${encodeURIComponent(service)}` : "/quote");
  };

  const goToProduct = (slug: string) => {
    close();
    router.push(`/?q=${encodeURIComponent(slug)}#catalog`);
  };

  const goToResults = () => {
    const q = query.trim();
    if (!q) return;
    close();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const showNotListed = Boolean(query.trim()) && vehicleHits.length === 0;

  // One flat action list across all sections so arrow keys walk vehicles →
  // not-listed fallback → products → see-all in visual order.
  const navActions = useMemo(
    () => [
      ...vehicleHits.map((hit) => () => goToQuote(hit)),
      ...(showNotListed ? [goToCustomQuote] : []),
      ...hits.map((hit) => () => goToProduct(hit.product.slug)),
      goToResults,
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vehicleHits, hits, showNotListed, query, service],
  );
  const notListedIndex = vehicleHits.length;
  const productOffset = vehicleHits.length + (showNotListed ? 1 : 0);

  const optionId = (index: number) => `${listboxId}-option-${index}`;
  const showPanel = open && Boolean(query.trim());

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(navActions.length - 1, i + 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(-1, i - 1));
    }
    if (e.key === "Enter") {
      if (activeIndex >= 0 && navActions[activeIndex]) {
        navActions[activeIndex]();
      } else {
        goToResults();
      }
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full max-w-xs", className)}>
      <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-label={t("search.searchProducts")}
          placeholder={t("search.placeholder")}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="w-full bg-transparent text-sm outline-none placeholder:text-foreground-muted/70"
        />
        {query && (
          <button
            type="button"
            aria-label={t("search.clearSearch")}
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="-mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-surface-raised"
          >
            <X className="h-4 w-4 text-foreground-muted" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-surface-raised p-2 shadow-lg sm:left-auto sm:right-0 sm:w-[26rem]"
          >
            <div className="flex items-center justify-between px-2 pt-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                {t("search.vehicles")}
              </p>
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                aria-expanded={filtersOpen}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors",
                  filtersOpen || category !== "all" || priceBand !== "any" || service
                    ? "bg-surface text-foreground"
                    : "text-foreground-muted hover:bg-surface hover:text-foreground",
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                {t("search.filters")}
              </button>
            </div>

            {filtersOpen && (
              <div className="mx-2 mt-2 flex flex-col gap-2.5 rounded-xl bg-surface p-2.5">
                <FilterRow label={t("search.vehicleTypeFilter")}>
                  {CATEGORY_FILTERS.map((option) => (
                    <FilterPill
                      key={option.value}
                      selected={category === option.value}
                      onClick={() => setCategory(option.value)}
                    >
                      {t(option.labelKey as Parameters<typeof t>[0])}
                    </FilterPill>
                  ))}
                </FilterRow>
                <FilterRow label={t("search.priceFilter")}>
                  {PRICE_FILTERS.map((option) => (
                    <FilterPill
                      key={option.value}
                      selected={priceBand === option.value}
                      onClick={() => setPriceBand(option.value)}
                    >
                      {option.label ?? t("search.anyPrice")}
                    </FilterPill>
                  ))}
                </FilterRow>
                <FilterRow label={t("search.serviceFilter")}>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    aria-label={t("search.serviceFilter")}
                    className="w-full rounded-lg border border-border bg-surface-raised px-2 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-accent-500"
                  >
                    <option value="">{t("search.serviceAny")}</option>
                    {QUOTE_SERVICES.map((value) => (
                      <option key={value} value={value}>
                        {t(`quote.services.${value}`)}
                      </option>
                    ))}
                  </select>
                </FilterRow>
              </div>
            )}

            <ul id={listboxId} role="listbox" aria-label={t("search.searchProducts")}>
              {vehicleHits.map((hit, index) => {
                const estimate = getPriceEstimate(hit.vehicle.type);
                const { photo } = BODY_STYLE_PHOTOS[bodyStyleForCategory(vehicleCategory(hit.vehicle))];
                const title = [hit.year, hit.vehicle.make, hit.vehicle.model]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <li key={hit.vehicle.id} role="option" id={optionId(index)} aria-selected={index === activeIndex}>
                    <button
                      type="button"
                      onClick={() => goToQuote(hit)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors",
                        index === activeIndex && "bg-surface",
                      )}
                    >
                      <span className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                        <Image src={photo} alt="" fill sizes="56px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{title}</span>
                        <span className="block truncate text-xs text-foreground-muted">
                          {hit.vehicle.type}
                          {!estimate.notApplicable &&
                            ` · ${formatEstimateRange(estimate.estLow, estimate.estHigh)}`}
                        </span>
                      </span>
                      <ArrowRight
                        className={cn(
                          "h-4 w-4 shrink-0 text-foreground-muted transition-opacity",
                          index === activeIndex ? "opacity-100" : "opacity-0",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}

              {showNotListed && (
                <li role="option" id={optionId(notListedIndex)} aria-selected={notListedIndex === activeIndex}>
                  <button
                    type="button"
                    onClick={goToCustomQuote}
                    onMouseEnter={() => setActiveIndex(notListedIndex)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-xl p-2.5 text-left text-sm transition-colors",
                      notListedIndex === activeIndex ? "bg-surface" : "text-foreground-muted",
                    )}
                  >
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {t("search.notListed", { query: query.trim() })}
                    </span>
                  </button>
                </li>
              )}

              {hits.length > 0 && (
                <li role="presentation" className="mt-1 border-t border-border pt-2">
                  <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                    {t("search.products")}
                  </p>
                </li>
              )}
              {hits.map((hit, i) => {
                const index = productOffset + i;
                const product = localizeProduct(hit.product, language);
                return (
                  <li key={hit.product.id} role="option" id={optionId(index)} aria-selected={index === activeIndex}>
                    <button
                      type="button"
                      onClick={() => goToProduct(hit.product.slug)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors",
                        index === activeIndex && "bg-surface",
                      )}
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface">
                        <Image src={product.baseImage} alt="" fill sizes="48px" className="object-contain p-1" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{product.title}</span>
                        <span className="block text-xs text-foreground-muted">
                          {formatPrice(product.basePrice)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}

              <li role="presentation" className="mt-1 border-t border-border pt-1">
                <button
                  type="button"
                  role="option"
                  id={optionId(navActions.length - 1)}
                  aria-selected={navActions.length - 1 === activeIndex}
                  onClick={goToResults}
                  onMouseEnter={() => setActiveIndex(navActions.length - 1)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-xl p-2.5 text-left text-sm transition-colors hover:bg-surface hover:text-foreground",
                    navActions.length - 1 === activeIndex
                      ? "bg-surface text-foreground"
                      : "text-foreground-muted",
                  )}
                >
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t("search.seeAllResults", { query: query.trim() })}</span>
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-1">{children}</div>
    </div>
  );
}

function FilterPill({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
        selected
          ? "bg-accent-500 text-neutral-950"
          : "bg-surface-raised text-foreground-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
