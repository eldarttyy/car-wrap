"use client";

import { Bookmark } from "lucide-react";
import { useRetailPicks } from "@/lib/retail/picks-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { pluralize } from "@/lib/i18n/plural";

/** Floating shortlist trigger, scoped to the Shop Wraps page. */
export function PicksButton() {
  const { count, openPicks } = useRetailPicks();
  const { language, t } = useLanguage();

  return (
    <button
      type="button"
      onClick={openPicks}
      aria-label={t("shopWraps.openShortlist", {
        count,
        itemWord: pluralize(count, language, {
          en: ["item", "items"],
          ru: ["товар", "товара", "товаров"],
        }),
      })}
      className="fixed bottom-5 right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-accent-500 px-6 font-medium text-neutral-950 shadow-lg transition-colors hover:bg-accent-600 sm:right-6"
    >
      <Bookmark className="h-5 w-5" />
      {t("shopWraps.shortlist")}
      {count > 0 && (
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-neutral-950 px-1.5 text-xs font-semibold text-white">
          {count}
        </span>
      )}
    </button>
  );
}
