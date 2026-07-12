"use client";

import Image from "next/image";
import { useState } from "react";
import { CompareSlider } from "@/components/ui/compare-slider";
import { RecoloredVehicleImage } from "@/components/ui/recolored-vehicle-image";
import { ColorPicker } from "@/components/ui/color-picker";
import { Swatch } from "@/components/ui/swatch";
import {
  BODY_STYLE_PHOTOS,
  bodyStyleForCategory,
  STUDIO_COLOR_PALETTE,
} from "@/lib/vehicle-photos";
import { TYPE_CATEGORY } from "@/lib/vehicle-search/data";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeColorName } from "@/lib/i18n/localize";

/**
 * Before/after wrap-color slider for the quote form, keyed off the selected
 * vehicle type's generic studio photo — appears as soon as a type is chosen
 * (e.g. right away when a header search result pre-fills the form).
 */
export function VehicleColorPreview({
  vehicleType,
  vehicleLabel,
}: {
  vehicleType: string;
  vehicleLabel: string;
}) {
  const { language, t } = useLanguage();
  const [colorHex, setColorHex] = useState(STUDIO_COLOR_PALETTE[3].hex);

  const category = TYPE_CATEGORY[vehicleType];
  if (!category) return null;
  const { photo, mask } = BODY_STYLE_PHOTOS[bodyStyleForCategory(category)];

  return (
    <div className="rounded-lg border border-border bg-surface-raised p-4">
      <p className="mb-3 text-sm font-medium">
        {t("quote.colorPreviewHeading", { vehicle: vehicleLabel })}
      </p>
      <div className="grid gap-4 sm:grid-cols-[5rem_1fr]">
        <div
          role="radiogroup"
          aria-label={t("configurator.colorAria")}
          className="flex flex-row flex-wrap items-center gap-2 sm:flex-col"
        >
          {STUDIO_COLOR_PALETTE.map((color) => (
            <Swatch
              key={color.hex}
              colorHex={color.hex}
              finish="gloss"
              label={localizeColorName(color.name, language)}
              selected={color.hex === colorHex}
              onSelect={() => setColorHex(color.hex)}
            />
          ))}
          <ColorPicker
            value={colorHex}
            selected={!STUDIO_COLOR_PALETTE.some((color) => color.hex === colorHex)}
            onChange={setColorHex}
            className="sm:flex-col"
          />
        </div>
        <CompareSlider
          label={vehicleLabel}
          className="sm:aspect-auto sm:h-56"
          before={
            <div className="relative h-full w-full">
              <Image
                src={photo}
                alt={`${t("configurator.stockAlt")} ${vehicleLabel}`}
                fill
                sizes="(min-width: 640px) 500px, 100vw"
                className="object-contain"
              />
            </div>
          }
          after={
            <RecoloredVehicleImage
              src={photo}
              maskSrc={mask}
              colorHex={colorHex}
              alt={`${vehicleLabel} ${t("configurator.wrappedAlt")}`}
              className="h-full w-full"
            />
          }
        />
      </div>
    </div>
  );
}
