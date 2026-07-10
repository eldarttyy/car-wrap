"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CompareSlider } from "@/components/ui/compare-slider";
import { ColorTintedImage } from "@/components/ui/color-tinted-image";
import { RecoloredVehicleImage } from "@/components/ui/recolored-vehicle-image";
import { ColorPicker } from "@/components/ui/color-picker";
import { Swatch } from "@/components/ui/swatch";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/cart-context";
import { getVehicleMask } from "@/lib/vehicle-photos";
import { formatPrice, cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeProduct, shortTitle } from "@/lib/i18n/localize";
import type { Product } from "@/lib/commerce/types";

export function ColorFinishExplorer({ builds: rawBuilds }: { builds: Product[] }) {
  const { language, t } = useLanguage();
  const builds = useMemo(() => rawBuilds.map((b) => localizeProduct(b, language)), [rawBuilds, language]);
  const [activeId, setActiveId] = useState(builds[0]?.id);
  const active = builds.find((b) => b.id === activeId) ?? builds[0];
  const [variantId, setVariantId] = useState(active?.variants[0]?.id);
  // A color from the free-form picker; overrides the variant swatch until a
  // swatch is clicked again. Survives switching builds, like the swatches.
  const [customHex, setCustomHex] = useState<string | null>(null);
  const { addItem } = useCart();

  const variant = useMemo(
    () => active?.variants.find((v) => v.id === variantId) ?? active?.variants[0],
    [active, variantId],
  );

  if (!active || !variant) return null;

  const previewHex = customHex ?? variant.colorHex;
  const bodyMask = getVehicleMask(active.baseImage);

  const selectBuild = (product: Product) => {
    setActiveId(product.id);
    setVariantId(product.variants[0]?.id);
  };

  return (
    <section aria-labelledby="explorer-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-accent-500">
            {t("explorer.eyebrow")}
          </p>
          <h2 id="explorer-heading" className="mt-2 font-display text-4xl tracking-wide sm:text-5xl">
            {t("explorer.heading")}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("explorer.featuredBuildsAria")}>
          {builds.map((build) => (
            <button
              key={build.id}
              role="tab"
              aria-selected={build.id === active.id}
              onClick={() => selectBuild(build)}
              className={cn(
                "rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
                build.id === active.id
                  ? "border-accent-500 bg-accent-500 text-neutral-950"
                  : "border-border text-foreground-muted hover:text-foreground",
              )}
            >
              {shortTitle(build.title, language)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <CompareSlider
          label={active.title}
          before={
            <div className="relative h-full w-full">
              <Image
                src={active.baseImage}
                alt={`Stock ${active.title}`}
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-contain"
              />
            </div>
          }
          after={
            bodyMask ? (
              <RecoloredVehicleImage
                src={active.baseImage}
                maskSrc={bodyMask}
                colorHex={previewHex}
                alt={`${active.title} in ${customHex ?? variant.colorName}`}
                className="h-full w-full"
              />
            ) : (
              <ColorTintedImage
                src={active.baseImage}
                alt={`${active.title} in ${variant.colorName}`}
                colorHex={previewHex}
                finish={variant.finish}
                className="h-full w-full"
              />
            )
          }
          className="lg:aspect-auto lg:h-[28rem]"
        />

        <div className="flex flex-col justify-center rounded-2xl border border-border bg-surface-raised p-6">
          <p className="text-sm text-foreground-muted">{active.title}</p>
          <p className="mt-1 text-2xl font-medium">{formatPrice(active.basePrice)}</p>
          <p className="mt-1 text-sm">
            {variant.colorName} · <span className="capitalize">{t(`finishes.${variant.finish}`)}</span>
          </p>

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
