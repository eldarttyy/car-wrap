"use client";

import { ImagePlus } from "lucide-react";
import { CompareSlider } from "@/components/ui/compare-slider";
import { useLanguage } from "@/lib/i18n/language-context";

const TILE_KEYS = ["tile1", "tile2", "tile3"] as const;

function PaintPanel({ coated, caption }: { coated: boolean; caption: string }) {
  return (
    <div
      className="relative flex h-full w-full items-end overflow-hidden rounded-lg"
      style={{
        background: coated
          ? "linear-gradient(150deg, #1c1c22 0%, #050507 45%, #2c2c35 60%, #0a0a0e 100%)"
          : "linear-gradient(150deg, #6b6b74 0%, #4a4a52 55%, #57575f 100%)",
      }}
    >
      {coated && (
        <div
          className="absolute -inset-y-1/4 left-1/4 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          aria-hidden="true"
        />
      )}
      <span className="relative p-4 text-xs font-medium text-white/80">{caption}</span>
    </div>
  );
}

export function GalleryPlaceholder() {
  const { t } = useLanguage();

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-20 sm:px-6 lg:px-8"
    >
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-500 sm:text-sm">
          {t("tintCeramic.gallery.eyebrow")}
        </p>
        <h2 id="gallery-heading" className="mt-3 font-display text-4xl uppercase tracking-wide sm:text-5xl">
          {t("tintCeramic.gallery.heading")}
        </h2>
        <p className="mt-4 text-base text-foreground-muted sm:text-lg">
          {t("tintCeramic.gallery.subheading")}
        </p>
      </header>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <CompareSlider
          label={t("tintCeramic.gallery.sliderLabel")}
          before={<PaintPanel coated={false} caption={t("tintCeramic.gallery.demoBeforeCaption")} />}
          after={<PaintPanel coated caption={t("tintCeramic.gallery.demoAfterCaption")} />}
          beforeLabel={t("tintCeramic.gallery.before")}
          afterLabel={t("tintCeramic.gallery.after")}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {TILE_KEYS.map((key) => (
            <figure key={key}>
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface text-foreground-muted">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-medium">{t("tintCeramic.gallery.placeholder")}</span>
              </div>
              <figcaption className="mt-2 text-xs text-foreground-muted">
                {t(`tintCeramic.gallery.${key}`)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
