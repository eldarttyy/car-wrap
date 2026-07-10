"use client";

import { Check } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/i18n/language-context";

const FILMS = [
  { key: "dyed", heat: 35, uv: 99 },
  { key: "carbon", heat: 65, uv: 99 },
  { key: "ceramic", heat: 90, uv: 99 },
] as const;

const FEATURE_KEYS = ["f1", "f2", "f3"] as const;

const SHADES = [
  { vlt: 5 },
  { vlt: 20 },
  { vlt: 35 },
  { vlt: 50 },
  { vlt: 70 },
] as const;

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-foreground-muted">{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-accent-500" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function TintEducation() {
  const { t } = useLanguage();

  return (
    <section
      id="window-tint"
      aria-labelledby="window-tint-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8"
    >
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-500 sm:text-sm">
          {t("tintCeramic.tint.eyebrow")}
        </p>
        <h2
          id="window-tint-heading"
          className="mt-3 font-display text-4xl uppercase tracking-wide sm:text-5xl"
        >
          {t("tintCeramic.tint.heading")}
        </h2>
        <p className="mt-4 text-base text-foreground-muted sm:text-lg">
          {t("tintCeramic.tint.subheading")}
        </p>
      </header>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {FILMS.map((film) => (
          <article
            key={film.key}
            className="flex flex-col rounded-2xl border border-border bg-surface p-6"
          >
            <Badge className="self-start">{t(`tintCeramic.tint.films.${film.key}.tier`)}</Badge>
            <h3 className="mt-4 font-display text-2xl tracking-wide">
              {t(`tintCeramic.tint.films.${film.key}.name`)}
            </h3>
            <p className="mt-3 text-sm text-foreground-muted">
              {t(`tintCeramic.tint.films.${film.key}.description`)}
            </p>
            <div className="mt-5 space-y-3">
              <Meter label={t("tintCeramic.tint.heatRejection")} value={film.heat} />
              <Meter label={t("tintCeramic.tint.uvBlock")} value={film.uv} />
            </div>
            <ul className="mt-5 space-y-2 text-sm">
              {FEATURE_KEYS.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" aria-hidden="true" />
                  {t(`tintCeramic.tint.films.${film.key}.${feature}`)}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-5 text-sm">
              <span className="font-semibold">{t("tintCeramic.tint.bestFor")}: </span>
              <span className="text-foreground-muted">
                {t(`tintCeramic.tint.films.${film.key}.bestFor`)}
              </span>
            </p>
          </article>
        ))}
      </div>

      <div className="mt-16 max-w-3xl">
        <h3 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
          {t("tintCeramic.tint.shades.heading")}
        </h3>
        <p className="mt-3 text-base text-foreground-muted">
          {t("tintCeramic.tint.shades.subheading")}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {SHADES.map(({ vlt }) => (
          <div key={vlt} className="rounded-2xl border border-border bg-surface p-4">
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-lg"
              style={{ background: "linear-gradient(165deg, #93c5fd 0%, #e0f2fe 45%, #fcd9a8 100%)" }}
            >
              <div
                className="absolute inset-0 bg-neutral-950"
                style={{ opacity: (100 - vlt) / 100 }}
              />
              <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
                {vlt}% {t("tintCeramic.tint.shades.vlt")}
              </span>
            </div>
            <p className="mt-3 font-semibold">{t(`tintCeramic.tint.shades.s${vlt}`)}</p>
            <p className="mt-1 text-xs text-foreground-muted">
              {t(`tintCeramic.tint.shades.s${vlt}Note`)}
            </p>
          </div>
        ))}
      </div>

      <Alert variant="warning" className="mt-8 max-w-3xl">
        {t("tintCeramic.tint.shades.legal")}
      </Alert>
    </section>
  );
}
