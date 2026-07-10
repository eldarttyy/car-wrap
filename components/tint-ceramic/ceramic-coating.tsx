"use client";

import Link from "next/link";
import { Check, Droplets, ShieldCheck, Sparkles, SprayCan, Sun } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

const BENEFITS = [
  { key: "hydrophobic", Icon: Droplets },
  { key: "uv", Icon: Sun },
  { key: "scratch", Icon: ShieldCheck },
  { key: "gloss", Icon: Sparkles },
  { key: "cleaning", Icon: SprayCan },
] as const;

const MAINTENANCE_KEYS = ["m1", "m2", "m3", "m4", "m5"] as const;

export function CeramicCoating() {
  const { t } = useLanguage();

  return (
    <section id="ceramic-coating" aria-labelledby="ceramic-coating-heading" className="scroll-mt-24 bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-500 sm:text-sm">
            {t("tintCeramic.ceramic.eyebrow")}
          </p>
          <h2
            id="ceramic-coating-heading"
            className="mt-3 font-display text-4xl uppercase tracking-wide sm:text-5xl"
          >
            {t("tintCeramic.ceramic.heading")}
          </h2>
          <p className="mt-4 text-base text-foreground-muted sm:text-lg">
            {t("tintCeramic.ceramic.subheading")}
          </p>
          <Link
            href="#packages"
            className="mt-4 inline-block text-sm font-medium text-accent-500 hover:text-accent-600"
          >
            {t("tintCeramic.ceramic.compareTiers")}
          </Link>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[3fr_2fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {BENEFITS.map(({ key, Icon }) => (
              <div key={key} className="flex gap-4 rounded-2xl border border-border bg-surface-raised p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-500/10 text-accent-500">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold">{t(`tintCeramic.ceramic.benefits.${key}.title`)}</h3>
                  <p className="mt-1 text-sm text-foreground-muted">
                    {t(`tintCeramic.ceramic.benefits.${key}.description`)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-surface-raised p-6">
            <h3 className="font-display text-2xl tracking-wide">
              {t("tintCeramic.ceramic.maintenance.heading")}
            </h3>
            <p className="mt-3 text-sm text-foreground-muted">
              {t("tintCeramic.ceramic.maintenance.intro")}
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              {MAINTENANCE_KEYS.map((key) => (
                <li key={key} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" aria-hidden="true" />
                  {t(`tintCeramic.ceramic.maintenance.${key}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
