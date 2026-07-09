"use client";

import { useLanguage } from "@/lib/i18n/language-context";

export function LanguageToggle() {
  const { language, toggleLanguage, t } = useLanguage();
  const isRussian = language === "ru";

  return (
    <button
      type="button"
      aria-label={isRussian ? t("languageToggle.switchToEnglish") : t("languageToggle.switchToRussian")}
      aria-pressed={isRussian}
      onClick={toggleLanguage}
      className="relative flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full px-2.5 text-xs font-semibold uppercase tracking-wide text-foreground-muted hover:bg-surface hover:text-foreground"
    >
      {isRussian ? "RU" : "EN"}
    </button>
  );
}
