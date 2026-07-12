"use client";

import { useMemo, useRef, useState } from "react";
import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitQuoteAction, type QuoteState } from "@/app/quote/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { useLanguage } from "@/lib/i18n/language-context";
import { WRAP_VEHICLE_TYPES, getPriceEstimate, formatEstimateRange } from "@/lib/wrap-pricing";
import {
  QUOTE_BUDGETS,
  QUOTE_BUDGET_LABELS,
  QUOTE_CONTACT_METHODS,
  QUOTE_FILM_BRANDS,
  QUOTE_HEAR_ABOUT,
  QUOTE_SERVICES,
  QUOTE_TIMELINES,
  type QuoteInput,
} from "@/lib/validation/quote";
import { QUOTE_INBOX } from "@/lib/quote/send-quote";
import { VEHICLES } from "@/lib/vehicle-search/data";
import { Combobox } from "@/components/ui/combobox";
import { VehicleColorPreview } from "@/components/quote/vehicle-color-preview";
import { cn } from "@/lib/utils";

/** Vehicle/service values arriving via URL params, validated in app/quote/page.tsx. */
export interface QuotePrefill {
  vehicleYear?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleType?: string;
  service?: string;
}

const initialState: QuoteState = {};

const VEHICLE_MAKES = [...new Set(VEHICLES.map((v) => v.make))].sort();
const ALL_MODELS = [...new Set(VEHICLES.map((v) => v.model))].sort();

/** Models for a known make (case-insensitive); empty when the make is free text. */
function modelsForMake(make: string): string[] {
  const normalized = make.trim().toLowerCase();
  if (!normalized) return [];
  const models = VEHICLES.filter((v) => v.make.toLowerCase() === normalized).map((v) => v.model);
  return [...new Set(models)].sort();
}

const textareaClass =
  "flex w-full rounded-lg border border-border bg-surface px-4 py-3 text-base text-foreground placeholder:text-foreground-muted transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-500 disabled:pointer-events-none disabled:opacity-50";

export function QuoteForm({ prefill = {} }: { prefill?: QuotePrefill }) {
  const [formKey, setFormKey] = useState(0);
  // Remounting the inner form resets its useActionState so "Submit another
  // request" starts from a clean slate rather than a stale success/error.
  return (
    <QuoteFormInner key={formKey} prefill={prefill} onReset={() => setFormKey((k) => k + 1)} />
  );
}

function QuoteFormInner({ prefill, onReset }: { prefill: QuotePrefill; onReset: () => void }) {
  const { t } = useLanguage();
  const [state, formAction] = useActionState(submitQuoteAction, initialState);
  const [selectedServices, setSelectedServices] = useState<string[]>(
    prefill.service ? [prefill.service] : [],
  );
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [vehicleType, setVehicleType] = useState(prefill.vehicleType ?? "");
  const [vehicleMake, setVehicleMake] = useState(prefill.vehicleMake ?? "");
  const [vehicleModel, setVehicleModel] = useState(prefill.vehicleModel ?? "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Suggest only the selected make's models; with no (or a free-text) make,
  // fall back to searching across every model in the dataset.
  const modelOptions = useMemo(() => {
    const models = modelsForMake(vehicleMake);
    return models.length > 0 ? models : ALL_MODELS;
  }, [vehicleMake]);

  const priceEstimate = useMemo(
    () => (vehicleType ? getPriceEstimate(vehicleType) : null),
    [vehicleType],
  );

  const fieldError = (field: keyof QuoteInput) => {
    const code = state.errors?.[field];
    return code ? t(`quote.errors.${code}`) : undefined;
  };

  if (state.ok) {
    return (
      <div className="flex flex-col items-center gap-6 py-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-3xl tracking-wide">{t("quote.successHeading")}</h1>
          <p className="mx-auto mt-3 max-w-md text-foreground-muted">{t("quote.successBody")}</p>
        </div>
        <Button type="button" variant="secondary" onClick={onReset}>
          {t("quote.sendAnother")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="font-display text-3xl tracking-wide sm:text-4xl">{t("quote.heading")}</h1>
        <p className="mt-3 text-foreground-muted">{t("quote.intro")}</p>
        <p className="mt-1 text-sm text-foreground-muted">{t("quote.requiredNote")}</p>
      </header>

      {state.formError && (
        <Alert variant="danger">
          {t("quote.errorGeneric")}{" "}
          <a href={`mailto:${QUOTE_INBOX}`} className="font-medium underline">
            {QUOTE_INBOX}
          </a>
          .
        </Alert>
      )}

      <form action={formAction} className="flex flex-col gap-10">
        {/* Honeypot: hidden from real users; a filled value flags a bot. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="company">Company</label>
          <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Contact info */}
        <Section title={t("quote.contactHeading")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={`${t("quote.fullName")} *`} htmlFor="fullName" error={fieldError("fullName")}>
              <Input id="fullName" name="fullName" required autoComplete="name" />
            </FormField>
            <FormField label={`${t("quote.email")} *`} htmlFor="email" error={fieldError("email")}>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </FormField>
            <FormField label={`${t("quote.phone")} *`} htmlFor="phone" error={fieldError("phone")}>
              <Input id="phone" name="phone" type="tel" required autoComplete="tel" />
            </FormField>
            <FormField
              label={`${t("quote.location")} *`}
              htmlFor="location"
              error={fieldError("location")}
              hint={t("quote.locationHint")}
            >
              <Input id="location" name="location" required autoComplete="postal-code" />
            </FormField>
          </div>

          <fieldset className="mt-4">
            <legend className="mb-1.5 block text-sm font-medium text-foreground">
              {t("quote.preferredContact")}
            </legend>
            <div className="flex flex-wrap gap-4">
              {QUOTE_CONTACT_METHODS.map((method, i) => (
                <label key={method} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="preferredContact"
                    value={method}
                    defaultChecked={i === 0}
                    className="h-4 w-4 accent-accent-500"
                  />
                  {t(
                    method === "email"
                      ? "quote.preferredEmail"
                      : method === "phone"
                        ? "quote.preferredPhone"
                        : "quote.preferredText",
                  )}
                </label>
              ))}
            </div>
          </fieldset>
        </Section>

        {/* Vehicle info */}
        <Section title={t("quote.vehicleHeading")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label={`${t("quote.vehicleYear")} *`}
              htmlFor="vehicleYear"
              error={fieldError("vehicleYear")}
            >
              <Input
                id="vehicleYear"
                name="vehicleYear"
                inputMode="numeric"
                required
                placeholder="2022"
                defaultValue={prefill.vehicleYear}
              />
            </FormField>
            <FormField
              label={`${t("quote.vehicleMake")} *`}
              htmlFor="vehicleMake"
              error={fieldError("vehicleMake")}
            >
              <Combobox
                id="vehicleMake"
                name="vehicleMake"
                required
                placeholder="Tesla"
                options={VEHICLE_MAKES}
                value={vehicleMake}
                onValueChange={setVehicleMake}
                onSelect={(make) => {
                  // A stale model from another make would make a nonsense combo.
                  if (vehicleModel && !modelsForMake(make).includes(vehicleModel)) {
                    setVehicleModel("");
                  }
                }}
                noResultsLabel={t("quote.noMatches")}
                variant={fieldError("vehicleMake") ? "error" : "default"}
              />
            </FormField>
            <FormField
              label={`${t("quote.vehicleModel")} *`}
              htmlFor="vehicleModel"
              error={fieldError("vehicleModel")}
            >
              <Combobox
                id="vehicleModel"
                name="vehicleModel"
                required
                placeholder="Model 3"
                options={modelOptions}
                value={vehicleModel}
                onValueChange={setVehicleModel}
                noResultsLabel={t("quote.noMatches")}
                variant={fieldError("vehicleModel") ? "error" : "default"}
              />
            </FormField>
            <FormField
              label={`${t("quote.vehicleType")} *`}
              htmlFor="vehicleType"
              error={fieldError("vehicleType")}
            >
              <Select
                id="vehicleType"
                name="vehicleType"
                required
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
              >
                <option value="" disabled>
                  {t("quote.vehicleTypePlaceholder")}
                </option>
                {WRAP_VEHICLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label={t("quote.currentColor")}
              htmlFor="currentColor"
              hint={t("quote.currentColorHint")}
            >
              <Input id="currentColor" name="currentColor" placeholder="Midnight Silver" />
            </FormField>
          </div>

          {priceEstimate &&
            (priceEstimate.notApplicable ? (
              <p className="text-sm text-foreground-muted">
                {t(
                  priceEstimate.reason === "excluded"
                    ? "quote.estimateExcluded"
                    : "quote.estimateFallback",
                )}
              </p>
            ) : (
              <div className="rounded-lg border border-border bg-surface-raised p-4">
                <p className="text-sm font-medium">
                  {t("quote.estimatedTotal", {
                    range: formatEstimateRange(priceEstimate.estLow, priceEstimate.estHigh),
                  })}
                </p>
                <p className="text-xs text-foreground-muted">{t("quote.estimateSecondary")}</p>
                <p className="mt-1 text-xs text-foreground-muted">{t("quote.estimateDisclaimer")}</p>
              </div>
            ))}

          {vehicleType && (
            <VehicleColorPreview
              vehicleType={vehicleType}
              vehicleLabel={
                vehicleMake && vehicleModel ? `${vehicleMake} ${vehicleModel}` : vehicleType
              }
            />
          )}
        </Section>

        {/* Project details */}
        <Section title={t("quote.projectHeading")}>
          <fieldset>
            <legend className="mb-1.5 block text-sm font-medium text-foreground">
              {t("quote.serviceRequested")} *
            </legend>
            <p className="mb-2 text-sm text-foreground-muted">{t("quote.serviceHint")}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {QUOTE_SERVICES.map((service) => (
                <label
                  key={service}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm"
                >
                  <input
                    type="checkbox"
                    name="services"
                    value={service}
                    defaultChecked={prefill.service === service}
                    // When none are checked, every box is `required` so the browser
                    // blocks submit; once one is checked, the requirement lifts.
                    required={selectedServices.length === 0}
                    onChange={(e) =>
                      setSelectedServices((prev) =>
                        e.target.checked
                          ? [...prev, service]
                          : prev.filter((s) => s !== service),
                      )
                    }
                    className="h-4 w-4 accent-accent-500"
                  />
                  {t(`quote.services.${service}`)}
                </label>
              ))}
            </div>
            {fieldError("services") && (
              <p className="mt-1.5 text-sm text-danger">{fieldError("services")}</p>
            )}
          </fieldset>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField label={t("quote.filmBrand")} htmlFor="filmBrand">
              <Select id="filmBrand" name="filmBrand" defaultValue="">
                <option value="">{t("quote.filmBrandDefault")}</option>
                {QUOTE_FILM_BRANDS.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label={t("quote.colorFinish")}
              htmlFor="colorFinish"
              hint={t("quote.colorFinishHint")}
            >
              <Input id="colorFinish" name="colorFinish" placeholder="Satin Battleship Gray" />
            </FormField>
            <FormField label={t("quote.budgetRange")} htmlFor="budget">
              <Select id="budget" name="budget" defaultValue="">
                <option value="">{t("quote.budgetPlaceholder")}</option>
                {QUOTE_BUDGETS.map((budget) => (
                  <option key={budget} value={budget}>
                    {budget === "not-sure" ? t("quote.budgetNotSure") : QUOTE_BUDGET_LABELS[budget]}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label={t("quote.timeline")} htmlFor="timeline">
              <Select id="timeline" name="timeline" defaultValue="">
                <option value="">{t("quote.timelinePlaceholder")}</option>
                {QUOTE_TIMELINES.map((tl) => (
                  <option key={tl} value={tl}>
                    {t(`quote.timelineOptions.${tl}`)}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField
            label={t("quote.areasToWrap")}
            htmlFor="areasToWrap"
            hint={t("quote.areasToWrapHint")}
          >
            <Input id="areasToWrap" name="areasToWrap" placeholder="Hood, roof, mirrors" />
          </FormField>
        </Section>

        {/* Additional info */}
        <Section title={t("quote.additionalHeading")}>
          <div>
            <Label htmlFor="photos">{t("quote.photos")}</Label>
            <input
              ref={fileInputRef}
              id="photos"
              type="file"
              multiple
              accept="image/*"
              // No `name` — file bytes are intentionally NOT posted to the server
              // action (default ~1MB body limit). Only the filenames below are sent.
              onChange={(e) =>
                setPhotoNames(Array.from(e.target.files ?? []).map((f) => f.name))
              }
              className={cn(
                textareaClass,
                "cursor-pointer py-2.5 file:mr-3 file:rounded-md file:border-0 file:bg-surface-raised file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground",
              )}
            />
            <input type="hidden" name="photoNames" value={photoNames.join(", ")} />
            <p className="mt-1.5 text-sm text-foreground-muted">{t("quote.photosHint")}</p>
            {photoNames.length > 0 && (
              <div className="mt-2 flex items-center gap-3 text-sm">
                <span className="text-foreground">
                  {t("quote.photosSelected", { count: photoNames.length })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoNames([]);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="text-accent-500 hover:text-accent-600"
                >
                  {t("quote.photosClear")}
                </button>
              </div>
            )}
          </div>

          <FormField label={t("quote.notes")} htmlFor="notes">
            <textarea id="notes" name="notes" rows={4} className={textareaClass} />
          </FormField>

          <FormField label={t("quote.hearAbout")} htmlFor="hearAbout">
            <Select id="hearAbout" name="hearAbout" defaultValue="">
              <option value="">{t("quote.hearAboutPlaceholder")}</option>
              {QUOTE_HEAR_ABOUT.map((src) => (
                <option key={src} value={src}>
                  {t(`quote.hearAboutOptions.${src}`)}
                </option>
              ))}
            </Select>
          </FormField>
        </Section>

        <SubmitButton size="lg" className="w-full sm:w-auto sm:self-start sm:px-12">
          {t("quote.submit")}
        </SubmitButton>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-display text-lg uppercase tracking-wide text-foreground">{title}</h2>
      {children}
    </section>
  );
}
