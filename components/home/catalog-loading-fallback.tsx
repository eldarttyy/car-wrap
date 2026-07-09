"use client";

import { useLanguage } from "@/lib/i18n/language-context";

export function CatalogLoadingFallback() {
  const { t } = useLanguage();
  return <div className="py-20 text-center text-foreground-muted">{t("common.loadingCatalog")}</div>;
}
