"use client";

import { useMemo, useState } from "react";
import { CompareSlider } from "@/components/ui/compare-slider";
import { SilhouetteStudio } from "@/components/ui/recolored-vehicle-silhouette";
import { ColorPicker } from "@/components/ui/color-picker";
import { Swatch } from "@/components/ui/swatch";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { CarTypeIcon } from "@/components/icons/car-type-icon";
import { useCart } from "@/lib/cart/cart-context";
import {
  CAR_TYPE_CATEGORIES,
  CAR_TYPE_DISPLAY_LABEL,
  buildExplorerProduct,
  getModelsForType,
  type CarTypeRow,
} from "@/lib/car-types";
import { getPriceEstimate, formatEstimateRange } from "@/lib/wrap-pricing";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeProduct, shortTitle } from "@/lib/i18n/localize";

const DEFAULT_TYPE = CAR_TYPE_CATEGORIES[0];
const DEFAULT_ROW = getModelsForType(DEFAULT_TYPE)[0];

export function ColorFinishExplorer() {
  const { language, t } = useLanguage();
  const [selectedType, setSelectedType] = useState(DEFAULT_TYPE);
  const [selectedRowId, setSelectedRowId] = useState(DEFAULT_ROW.id);
  const [variantId, setVariantId] = useState(() => buildExplorerProduct(DEFAULT_ROW).variants[0].id);
  // A color from the free-form picker; overrides the variant swatch until a
  // swatch is clicked again. Survives switching builds, like the swatches.
  const [customHex, setCustomHex] = useState<string | null>(null);
  const { addItem } = useCart();

  const priceEstimate = useMemo(() => getPriceEstimate(selectedType), [selectedType]);
  const modelsForType = useMemo(() => getModelsForType(selectedType), [selectedType]);
  const activeRow = useMemo(
    () => modelsForType.find((r) => r.id === selectedRowId) ?? modelsForType[0],
    [modelsForType, selectedRowId],
  );
  const active = useMemo(
    () => (activeRow ? localizeProduct(buildExplorerProduct(activeRow), language) : undefined),
    [activeRow, language],
  );

  const variant = useMemo(
    () => active?.variants.find((v) => v.id === variantId) ?? active?.variants[0],
    [active, variantId],
  );

  if (!active || !variant) return null;

  const previewHex = customHex ?? variant.colorHex;
  // Neutral "unpainted" body for the before side of the compare slider.
  const stockHex = "#c9ccd1";

  const selectType = (type: string) => {
    const firstRow = getModelsForType(type)[0];
    setSelectedType(type);
    setSelectedRowId(firstRow.id);
    setVariantId(buildExplorerProduct(firstRow).variants[0].id);
    setCustomHex(null);
  };

  const selectModel = (row: CarTypeRow) => {
    setSelectedRowId(row.id);
    setVariantId(buildExplorerProduct(row).variants[0].id);
    setCustomHex(null);
  };

  return (
    <section aria-labelledby="explorer-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-widest text-accent-500">
          {t("explorer.eyebrow")}
        </p>
        <h2 id="explorer-heading" className="mt-2 font-display text-4xl tracking-wide sm:text-5xl">
          {t("explorer.heading")}
        </h2>
      </div>

      <div className="mb-6">
        <p className="mb-3 text-sm text-foreground-muted">{t("explorer.chooseType")}</p>
        <div
          role="tablist"
          aria-label={t("explorer.chooseTypeAria")}
          className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-10"
        >
          {CAR_TYPE_CATEGORIES.map((type) => (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={type === selectedType}
              onClick={() => selectType(type)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors",
                type === selectedType
                  ? "border-accent-500 bg-accent-500/10 text-accent-500"
                  : "border-border text-foreground-muted hover:border-foreground-muted hover:text-foreground",
              )}
            >
              <CarTypeIcon carType={type} className="h-8 w-14" />
              <span className="text-[11px] font-medium leading-tight">
                {CAR_TYPE_DISPLAY_LABEL[type] ?? type}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-2">
        <p className="mr-1 text-sm text-foreground-muted">{t("explorer.chooseModel")}</p>
        <div role="tablist" aria-label={t("explorer.chooseModelAria")} className="flex flex-wrap gap-2">
          {modelsForType.map((row) => (
            <button
              key={row.id}
              type="button"
              role="tab"
              aria-selected={row.id === active.id}
              onClick={() => selectModel(row)}
              className={cn(
                "rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
                row.id === active.id
                  ? "border-accent-500 bg-accent-500 text-neutral-950"
                  : "border-border text-foreground-muted hover:text-foreground",
              )}
            >
              {shortTitle(`${row.brand} ${row.model}`, language)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div>
          <p className="mb-2 inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-foreground-muted">
            {t("explorer.illustrativePreviewNote")}
          </p>
          <CompareSlider
            label={active.title}
            before={<SilhouetteStudio carType={selectedType} colorHex={stockHex} finish="satin" />}
            after={
              <SilhouetteStudio carType={selectedType} colorHex={previewHex} finish={variant.finish} />
            }
            className="lg:aspect-auto lg:h-[28rem]"
          />
        </div>

        <div className="flex flex-col justify-center rounded-2xl border border-border bg-surface-raised p-6">
          <p className="text-sm text-foreground-muted">{active.title}</p>
          <p className="mt-1 text-sm">
            {variant.colorName} · <span className="capitalize">{t(`finishes.${variant.finish}`)}</span>
          </p>

          {priceEstimate.notApplicable ? (
            <p className="mt-4 text-sm text-foreground-muted">
              {t(
                priceEstimate.reason === "excluded"
                  ? "explorer.estimateExcluded"
                  : "explorer.estimateFallback",
              )}
            </p>
          ) : (
            <div className="mt-4 rounded-lg border border-border bg-surface p-4">
              <p className="text-base font-medium">
                {t("explorer.estimatedTotal", {
                  range: formatEstimateRange(priceEstimate.estLow, priceEstimate.estHigh),
                })}
              </p>
              <p className="text-sm text-foreground-muted">{t("explorer.estimateSecondary")}</p>
              <p className="mt-1 text-xs text-foreground-muted">{t("explorer.estimateDisclaimer")}</p>
              <LinkButton
                href={`/quote?${new URLSearchParams({ vehicleType: selectedType }).toString()}`}
                variant="secondary"
                size="sm"
                className="mt-3"
              >
                {t("explorer.estimateCta")}
              </LinkButton>
            </div>
          )}

          <div
            role="radiogroup"
            aria-label={t("explorer.finishAndColorAria")}
            className="mt-5 flex flex-wrap gap-3"
          >
            {active.variants.map((v) => (
              <Swatch
                key={v.id}
                colorHex={v.colorHex}
                finish={v.finish}
                label={`${v.colorName}, ${t(`finishes.${v.finish}`)}`}
                selected={customHex === null && v.id === variant.id}
                size="lg"
                onSelect={() => {
                  setCustomHex(null);
                  setVariantId(v.id);
                }}
              />
            ))}
          </div>

          <ColorPicker
            value={previewHex}
            selected={customHex !== null}
            onChange={setCustomHex}
            className="mt-4"
          />

          <Button
            variant="primary"
            size="lg"
            magnetic
            className="mt-6"
            onClick={() => addItem(active, variant)}
          >
            {t("explorer.addToCart", { color: variant.colorName })}
          </Button>
          <p className="mt-3 text-xs text-foreground-muted">{t("explorer.dragHint")}</p>
        </div>
      </div>
    </section>
  );
}
