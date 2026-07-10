"use client";

import { LinkButton } from "@/components/ui/link-button";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";
import type { TranslationKey } from "@/lib/i18n/dictionary";

type PackageKey =
  | "tintDyed"
  | "tintCarbon"
  | "tintCeramicFilm"
  | "coatEssential"
  | "coatPro"
  | "coatUltimate";

interface ServicePackage {
  key: PackageKey;
  price: string;
  learnMoreHref: string;
  popular: boolean;
}

const TINT_PACKAGES: ServicePackage[] = [
  { key: "tintDyed", price: "$149–$249", learnMoreHref: "#window-tint", popular: false },
  { key: "tintCarbon", price: "$249–$399", learnMoreHref: "#window-tint", popular: true },
  { key: "tintCeramicFilm", price: "$399–$649", learnMoreHref: "#window-tint", popular: false },
];

const COATING_PACKAGES: ServicePackage[] = [
  { key: "coatEssential", price: "$299–$449", learnMoreHref: "#ceramic-coating", popular: false },
  { key: "coatPro", price: "$599–$899", learnMoreHref: "#ceramic-coating", popular: true },
  { key: "coatUltimate", price: "$999–$1,499", learnMoreHref: "#ceramic-coating", popular: false },
];

export function ServicePackages() {
  const { t } = useLanguage();

  const groups: { heading: string; packages: ServicePackage[] }[] = [
    { heading: t("tintCeramic.packages.tintGroup"), packages: TINT_PACKAGES },
    { heading: t("tintCeramic.packages.ceramicGroup"), packages: COATING_PACKAGES },
  ];

  return (
    <section
      id="packages"
      aria-labelledby="packages-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8"
    >
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-500 sm:text-sm">
          {t("tintCeramic.packages.eyebrow")}
        </p>
        <h2 id="packages-heading" className="mt-3 font-display text-4xl uppercase tracking-wide sm:text-5xl">
          {t("tintCeramic.packages.heading")}
        </h2>
        <p className="mt-4 text-base text-foreground-muted sm:text-lg">
          {t("tintCeramic.packages.subheading")}
        </p>
      </header>

      {groups.map((group) => (
        <div key={group.heading} className="mt-12">
          <h3 className="font-display text-2xl tracking-wide">{group.heading}</h3>
          <div className="mt-5 grid gap-4 gap-y-6 md:grid-cols-3">
            {group.packages.map((pkg) => {
              const item = `tintCeramic.packages.items.${pkg.key}` as const;
              return (
                <article
                  key={pkg.key}
                  className={cn(
                    "relative flex flex-col rounded-2xl border bg-surface p-6",
                    pkg.popular ? "border-accent-500 shadow-glow" : "border-border",
                  )}
                >
                  {pkg.popular && (
                    <span className="absolute -top-3 left-6 rounded-full bg-accent-500 px-3 py-0.5 text-xs font-semibold text-neutral-950">
                      {t("tintCeramic.packages.mostPopular")}
                    </span>
                  )}
                  <h4 className="font-display text-2xl tracking-wide">
                    {t(`${item}.name` as TranslationKey)}
                  </h4>
                  <p className="mt-2">
                    <span className="text-2xl font-semibold">{pkg.price}</span>
                    <span className="ml-2 text-xs text-foreground-muted">
                      {t("tintCeramic.packages.priceRange")}
                    </span>
                  </p>
                  <dl className="mt-5 space-y-3 text-sm">
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-foreground-muted">
                        {t("tintCeramic.packages.protection")}
                      </dt>
                      <dd className="mt-0.5">{t(`${item}.protection` as TranslationKey)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-foreground-muted">
                        {t("tintCeramic.packages.lifespan")}
                      </dt>
                      <dd className="mt-0.5">{t(`${item}.lifespan` as TranslationKey)}</dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex flex-col gap-2 pt-6">
                    <LinkButton href="#quote" variant="primary" size="sm">
                      {t("tintCeramic.packages.getQuote")}
                    </LinkButton>
                    <LinkButton href={pkg.learnMoreHref} variant="ghost" size="sm">
                      {t("tintCeramic.packages.learnMore")}
                    </LinkButton>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
