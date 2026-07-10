"use client";

import { useCallback, useEffect, useState } from "react";
import { RetailExplorer } from "./retail-explorer";
import { PicksDrawer } from "./picks-drawer";
import { PicksButton } from "./picks-button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { RetailPicksProvider } from "@/lib/retail/picks-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { retail, type RetailProduct } from "@/lib/retail";

export function ShopWrapsView() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<RetailProduct[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    setProducts(null);
    let cancelled = false;
    retail
      .listWraps()
      .then((items) => {
        if (!cancelled) setProducts(items);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => load(), [load]);

  return (
    <RetailPicksProvider>
      <section
        aria-labelledby="shop-wraps-heading"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <Breadcrumbs
          items={[{ label: t("common.home"), href: "/" }, { label: t("shopWraps.heading") }]}
        />

        <header className="mt-8 mb-10 max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-500 sm:text-sm">
            {t("shopWraps.eyebrow")}
          </p>
          <h1
            id="shop-wraps-heading"
            className="mt-3 font-display text-4xl uppercase tracking-wide sm:text-6xl"
          >
            {t("shopWraps.heading")}
          </h1>
          <p className="mt-4 text-base text-foreground-muted sm:text-lg">
            {t("shopWraps.subheading")}
          </p>
          <p className="mt-2 text-xs text-foreground-muted">
            {t("shopWraps.disclaimer")} {t("shopWraps.previewNote")}
          </p>
        </header>

        {error ? (
          <div className="flex max-w-xl flex-col items-start gap-4">
            <Alert variant="danger">{t("shopWraps.loadError")}</Alert>
            <Button variant="secondary" onClick={load}>
              {t("shopWraps.retry")}
            </Button>
          </div>
        ) : (
          <RetailExplorer products={products} />
        )}
      </section>

      <PicksDrawer products={products ?? []} />
      <PicksButton />
    </RetailPicksProvider>
  );
}
