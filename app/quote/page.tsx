import type { Metadata } from "next";
import { QuoteForm, type QuotePrefill } from "@/components/quote/quote-form";
import { isKnownVehicleType } from "@/lib/wrap-pricing";
import { QUOTE_SERVICES } from "@/lib/validation/quote";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Request a detailed quote for your vinyl wrap, color change, paint protection film, or window tint. Tell us about your vehicle and project and we'll follow up within one business day.",
};

type QuoteSearchParams = Promise<Record<string, string | string[] | undefined>>;

const asString = (value: string | string[] | undefined): string =>
  typeof value === "string" ? value.trim() : "";

export default async function QuotePage({ searchParams }: { searchParams: QuoteSearchParams }) {
  const params = await searchParams;

  // Prefill from the header vehicle search or the explorer's estimate CTA.
  // Only trust values our own UI produces — a known vehicle type, a real
  // service id, a plausible year — anything else falls back to empty fields.
  const vehicleType = asString(params.vehicleType);
  const service = asString(params.service);
  const vehicleYear = asString(params.vehicleYear);
  const prefill: QuotePrefill = {
    vehicleType: isKnownVehicleType(vehicleType) ? vehicleType : "",
    service: (QUOTE_SERVICES as readonly string[]).includes(service) ? service : "",
    vehicleYear: /^\d{4}$/.test(vehicleYear) ? vehicleYear : "",
    vehicleMake: asString(params.vehicleMake).slice(0, 60),
    vehicleModel: asString(params.vehicleModel).slice(0, 60),
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <QuoteForm prefill={prefill} />
    </div>
  );
}
