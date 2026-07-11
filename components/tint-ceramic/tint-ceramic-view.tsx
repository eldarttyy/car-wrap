"use client";

import { Mail, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { TintEducation } from "./tint-education";
import { CeramicCoating } from "./ceramic-coating";
import { ServicePackages } from "./service-packages";
import { GalleryPlaceholder } from "./gallery-placeholder";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";

export function TintCeramicView() {
  const { t } = useLanguage();

  const stats = [
    { value: t("tintCeramic.hero.statYearsValue"), label: t("tintCeramic.hero.statYearsLabel") },
    { value: t("tintCeramic.hero.statVehiclesValue"), label: t("tintCeramic.hero.statVehiclesLabel") },
    { value: t("tintCeramic.hero.statWarrantyValue"), label: t("tintCeramic.hero.statWarrantyLabel") },
  ];

  return (
    <>
      <section aria-labelledby="tint-ceramic-heading" className="bg-neutral-950 text-white">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-400 sm:text-sm">
            {t("tintCeramic.hero.eyebrow")}
          </p>
          <h1
            id="tint-ceramic-heading"
            className="mt-4 max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-wide sm:text-6xl lg:text-7xl"
          >
            {t("tintCeramic.hero.heading")}
          </h1>
          <p className="mt-6 max-w-2xl text-base text-neutral-200 sm:text-lg">
            {t("tintCeramic.hero.subheading")}
          </p>
          <p className="mt-4 max-w-2xl text-sm text-neutral-400">{t("tintCeramic.hero.trust")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <LinkButton href="#quote" variant="primary" size="lg" magnetic className="w-full sm:w-auto">
              {t("tintCeramic.hero.ctaPrimary")}
            </LinkButton>
            <LinkButton
              href="#packages"
              variant="outline"
              size="lg"
              className="w-full border-white/30 text-white hover:bg-white/10 sm:w-auto"
            >
              {t("tintCeramic.hero.ctaSecondary")}
            </LinkButton>
          </div>

          <dl className="mt-12 grid grid-cols-1 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="mt-1 text-sm text-neutral-400">{stat.label}</dt>
                <dd className="font-display text-3xl tracking-wide sm:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <TintEducation />
      <CeramicCoating />
      <ServicePackages />
      <GalleryPlaceholder />

      <section id="quote" aria-labelledby="quote-heading" className="scroll-mt-24 bg-neutral-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h2 id="quote-heading" className="font-display text-4xl uppercase tracking-wide sm:text-5xl">
            {t("tintCeramic.quote.heading")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-neutral-300">{t("tintCeramic.quote.subheading")}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <a
              href="mailto:quotes@nopaintwraps.example"
              className={cn(buttonVariants({ variant: "primary", size: "lg" }), "w-full sm:w-auto")}
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
              {t("tintCeramic.quote.emailCta")}
            </a>
            <a
              href="tel:+15550123456"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "w-full border-white/30 text-white hover:bg-white/10 sm:w-auto",
              )}
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              {t("tintCeramic.quote.callCta")}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
