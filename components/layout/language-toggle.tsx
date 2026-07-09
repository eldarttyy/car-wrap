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
      className="relative rounded-full px-2.5 py-2 text-xs font-semibold uppercase tracking-wide text-foreground-muted hover:bg-surface hover:text-foreground"
    >
      {isRussian ? "RU" : "EN"}
    </button>
  );
}
