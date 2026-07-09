"use client";

import { useLanguage } from "@/lib/i18n/language-context";

export function SkipToContent() {
  const { t } = useLanguage();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent-500 focus:px-4 focus:py-2 focus:text-neutral-950"
    >
      {t("common.skipToContent")}
    </a>
  );
}
