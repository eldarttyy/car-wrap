"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ColorTintedImage } from "@/components/ui/color-tinted-image";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeCategory } from "@/lib/i18n/localize";
import type { CategoryCardContent } from "@/lib/cms/types";

const QUICK_FINISHES = ["gloss", "matte", "satin", "chrome"] as const;

export function MegaMenu({ categories }: { categories: CategoryCardContent[] }) {
  const { language, t } = useLanguage();
  const localizedCategories = categories.map((c) => localizeCategory(c, language));
  const [active, setActive] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const open = (id: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActive(id);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setActive(null), 150);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setActive(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const activeCategory = localizedCategories.find((c) => c.id === active);

  return (
    <div ref={navRef} className="relative hidden lg:block" onMouseLeave={scheduleClose}>
      <ul className="flex items-center gap-1">
        {localizedCategories.map((category) => (
          <li key={category.id}>
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={active === category.id}
              aria-controls={`${panelId}-${category.id}`}
              onMouseEnter={() => open(category.id)}
              onFocus={() => open(category.id)}
              onClick={() => setActive((prev) => (prev === category.id ? null : category.id))}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              {category.label}
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {activeCategory && (
          <motion.div
            id={`${panelId}-${activeCategory.id}`}
            role="region"
            aria-label={t("megaMenu.quickLinksFor", { label: activeCategory.label })}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => open(activeCategory.id)}
            className="absolute left-0 top-full z-40 mt-2 w-[420px] rounded-2xl border border-border bg-surface-raised p-5 shadow-lg"
          >
            <div className="flex gap-5">
              <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-surface">
                <ColorTintedImage
                  src={activeCategory.image}
                  alt=""
                  colorHex="#82828f"
                  finish="satin"
                  className="h-full w-full"
                />
              </div>
              <div className="flex-1">
                <p className="font-display text-lg tracking-wide">{activeCategory.label}</p>
                <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                  {QUICK_FINISHES.map((finish) => (
                    <li key={finish}>
                      <Link
                        href={`/?category=${activeCategory.category}&finish=${finish}#catalog`}
                        className="capitalize text-foreground-muted hover:text-accent-500"
                        onClick={() => setActive(null)}
                      >
                        {t(`finishes.${finish}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/?category=${activeCategory.category}#catalog`}
                  onClick={() => setActive(null)}
                  className="mt-3 inline-block text-sm font-medium text-accent-500 hover:text-accent-600"
                >
                  {t("megaMenu.shopAll", { label: activeCategory.label })}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
