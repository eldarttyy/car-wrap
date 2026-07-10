"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";
import { CompareSlider } from "@/components/ui/compare-slider";
import { RecoloredVehicleImage } from "@/components/ui/recolored-vehicle-image";
import { ColorPicker } from "@/components/ui/color-picker";
import { Swatch } from "@/components/ui/swatch";
import { getMakes, getModels, getYears } from "@/lib/fitment/data";
import { getVehiclePhoto, STUDIO_COLOR_PALETTE } from "@/lib/vehicle-photos";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeColorName } from "@/lib/i18n/localize";

export function VehicleConfigurator() {
  const { t, language } = useLanguage();
  const STEPS = [t("configurator.stepMake"), t("configurator.stepModel"), t("configurator.stepYear")];
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [make, setMake] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [year, setYear] = useState<number | null>(null);
  // Lives independently of make/model/year so switching vehicles never resets it.
  const [colorHex, setColorHex] = useState(STUDIO_COLOR_PALETTE[0].hex);
  const router = useRouter();

  const makes = useMemo(() => getMakes(), []);
  const models = useMemo(() => (make ? getModels(make) : []), [make]);
  const years = useMemo(() => (make && model ? getYears(make, model) : []), [make, model]);

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const reset = () => {
    setMake(null);
    setModel(null);
    setYear(null);
    goTo(0);
  };

  const complete = Boolean(make && model && year);
  const vehicleLabel = year ? `${year} ${make} ${model}` : `${make} ${model}`;
  const matchesTemplate = t("configurator.showingMatches", { vehicle: "@@VEHICLE@@" });
  const [matchesPrefix, matchesSuffix] = matchesTemplate.split("@@VEHICLE@@");

  return (
    <section
      id="configurator"
      aria-labelledby="configurator-heading"
      className="relative z-10 mx-auto -mt-16 w-full max-w-3xl px-4 sm:px-6"
    >
      <div className="rounded-3xl border border-border bg-surface-raised p-6 shadow-lg sm:p-8">
        <div className="flex items-center justify-between">
          <h2 id="configurator-heading" className="font-display text-lg tracking-wide">
            {t("configurator.heading")}
          </h2>
          <ol className="flex items-center gap-2" aria-label={t("configurator.stepsAria")}>
            {STEPS.map((label, i) => (
              <li key={label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                    i < step
                      ? "bg-accent-500 text-neutral-950"
                      : i === step
                        ? "border-2 border-accent-500 text-accent-500"
                        : "border border-border text-foreground-muted",
                  )}
                  aria-current={i === step ? "step" : undefined}
                >
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="hidden text-xs text-foreground-muted sm:inline">{label}</span>
              </li>
            ))}
          </ol>
        </div>

        <p aria-live="polite" className="sr-only">
          {t("configurator.stepAnnounce", { n: step + 1, total: STEPS.length, label: STEPS[step] })}
        </p>

        <div className="relative mt-5 min-h-[9rem] overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 0 && (
              <motion.div
                key="make"
                custom={direction}
                initial={{ x: direction * 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -direction * 40, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="mb-3 text-sm text-foreground-muted">{t("configurator.chooseMake")}</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label={t("configurator.stepMake")}>
                  {makes.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMake(m);
                        setModel(null);
                        setYear(null);
                        goTo(1);
                      }}
                      className="rounded-full border border-border px-4 py-2.5 text-sm font-medium hover:border-accent-500 hover:text-accent-500"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="model"
                custom={direction}
                initial={{ x: direction * 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -direction * 40, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  onClick={() => goTo(0)}
                  className="mb-3 flex items-center gap-1 text-sm text-foreground-muted hover:text-foreground"
                >
                  <ChevronLeft className="h-4 w-4" /> {make}
                </button>
                <p className="mb-3 text-sm text-foreground-muted">{t("configurator.chooseModel")}</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label={t("configurator.stepModel")}>
                  {models.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setModel(m);
                        setYear(null);
                        goTo(2);
                      }}
                      className="rounded-full border border-border px-4 py-2.5 text-sm font-medium hover:border-accent-500 hover:text-accent-500"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="year"
                custom={direction}
                initial={{ x: direction * 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -direction * 40, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className="mb-3 flex items-center gap-1 text-sm text-foreground-muted hover:text-foreground"
                >
                  <ChevronLeft className="h-4 w-4" /> {make} {model}
                </button>
                <p className="mb-3 text-sm text-foreground-muted">{t("configurator.chooseYear")}</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label={t("configurator.stepYear")}>
                  {years.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => {
                        setYear(y);
                        router.push(`/?make=${encodeURIComponent(make!)}&model=${encodeURIComponent(model!)}&year=${y}#catalog`);
                      }}
                      className={cn(
                        "rounded-full border px-4 py-2.5 text-sm font-medium hover:border-accent-500 hover:text-accent-500",
                        year === y ? "border-accent-500 text-accent-500" : "border-border",
                      )}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {make && model && (
          <div className="mt-6 border-t border-border pt-5">
            <p className="mb-3 text-sm text-foreground-muted">{t("configurator.previewHeading")}</p>
            <div className="grid gap-4 sm:grid-cols-[5rem_1fr]">
              <div
                role="radiogroup"
                aria-label={t("configurator.colorAria")}
                className="flex flex-row flex-wrap items-center gap-2 sm:flex-col"
              >
                {STUDIO_COLOR_PALETTE.map((c) => (
                  <Swatch
                    key={c.hex}
                    colorHex={c.hex}
                    finish="gloss"
                    label={localizeColorName(c.name, language)}
                    selected={c.hex === colorHex}
                    onSelect={() => setColorHex(c.hex)}
                  />
                ))}
                <ColorPicker
                  value={colorHex}
                  selected={!STUDIO_COLOR_PALETTE.some((c) => c.hex === colorHex)}
                  onChange={setColorHex}
                  className="sm:flex-col"
                />
              </div>
              <CompareSlider
                label={vehicleLabel}
                className="sm:aspect-auto sm:h-64"
                before={
                  <div className="relative h-full w-full">
                    <Image
                      src={getVehiclePhoto(make, model).photo}
                      alt={`${t("configurator.stockAlt")} ${vehicleLabel}`}
                      fill
                      sizes="(min-width: 640px) 500px, 100vw"
                      className="object-contain"
                    />
                  </div>
                }
                after={
                  <RecoloredVehicleImage
                    src={getVehiclePhoto(make, model).photo}
                    maskSrc={getVehiclePhoto(make, model).mask}
                    colorHex={colorHex}
                    alt={`${vehicleLabel} ${t("configurator.wrappedAlt")}`}
                    className="h-full w-full"
                  />
                }
              />
            </div>
          </div>
        )}

        {complete && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <p className="text-sm">
              {matchesPrefix}
              <span className="font-medium">{vehicleLabel}</span>
              {matchesSuffix}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={reset} className="text-sm text-foreground-muted hover:text-foreground">
                {t("configurator.reset")}
              </button>
              <LinkButton
                href={`/?make=${encodeURIComponent(make!)}&model=${encodeURIComponent(model!)}&year=${year}#catalog`}
                variant="primary"
                size="sm"
              >
                {t("configurator.viewMatches")}
              </LinkButton>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
