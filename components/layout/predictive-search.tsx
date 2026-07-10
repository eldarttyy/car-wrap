"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { SearchHit } from "@/lib/search/types";
import { cn, formatPrice } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeProduct } from "@/lib/i18n/localize";

export function PredictiveSearch({ className }: { className?: string } = {}) {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const router = useRouter();

  useEffect(() => {
    if (!query.trim()) {
      setHits([]);
      return;
    }
    let cancelled = false;
    const handle = setTimeout(async () => {
      const { search } = await import("@/lib/search/local-provider");
      const results = await search.search(query);
      if (!cancelled) {
        setHits(results);
        setActiveIndex(-1);
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const goToProduct = (slug: string) => {
    setOpen(false);
    setQuery("");
    router.push(`/?q=${encodeURIComponent(slug)}#catalog`);
  };

  const goToResults = () => {
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    setQuery("");
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(hits.length - 1, i + 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    }
    if (e.key === "Enter") {
      if (activeIndex >= 0 && hits[activeIndex]) {
        goToProduct(hits[activeIndex].product.slug);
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
          aria-expanded={open && hits.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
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
        {open && hits.length > 0 && (
          <motion.ul
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-40 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-border bg-surface-raised p-2 shadow-lg"
          >
            {hits.map((hit, index) => {
              const product = localizeProduct(hit.product, language);
              return (
                <li key={hit.product.id} role="option" aria-selected={index === activeIndex}>
                  <button
                    type="button"
                    onClick={() => goToProduct(hit.product.slug)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${
                      index === activeIndex ? "bg-surface" : ""
                    }`}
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
            <li className="mt-1 border-t border-border pt-1">
              <button
                type="button"
                onClick={goToResults}
                className="flex w-full items-center gap-2 rounded-xl p-2.5 text-left text-sm text-foreground-muted transition-colors hover:bg-surface hover:text-foreground"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t("search.seeAllResults", { query: query.trim() })}</span>
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
