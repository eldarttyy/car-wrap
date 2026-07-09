"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeColorName } from "@/lib/i18n/localize";
import type { FinishKey } from "@/lib/commerce/types";

export interface ColorSwatchEntry {
  colorHex: string;
  colorName: string;
  finish: FinishKey;
}

export function ShopByColorWall({ colors }: { colors: ColorSwatchEntry[] }) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("color");

  const select = (hex: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (active === hex) {
      params.delete("color");
    } else {
      params.set("color", hex);
    }
    router.push(`/?${params.toString()}#catalog`);
  };

  return (
    <section aria-labelledby="color-wall-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <h2 id="color-wall-heading" className="font-display text-4xl tracking-wide sm:text-5xl">
        {t("colorWall.heading")}
      </h2>
      <p className="mt-2 max-w-xl text-foreground-muted">{t("colorWall.subheading")}</p>

      <ul className="mt-8 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-10" role="list">
        {colors.map((c) => {
          const colorName = localizeColorName(c.colorName, language);
          return (
            <li key={c.colorHex}>
              <button
                type="button"
                aria-pressed={active === c.colorHex}
                aria-label={t("colorWall.filterBy", { color: colorName })}
                title={colorName}
                onClick={() => select(c.colorHex)}
                className={cn(
                  "group relative aspect-square w-full origin-center rounded-lg transition-transform duration-200 ease-out hover:z-10 hover:scale-125 hover:shadow-lg focus-visible:z-10 focus-visible:scale-125",
                  active === c.colorHex && "ring-2 ring-accent-500 ring-offset-2 ring-offset-background",
                )}
                style={{ backgroundColor: c.colorHex }}
              >
                <span className="sr-only">{colorName}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
