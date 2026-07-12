import wrapPricingData from "@/data/wrap-size-pricing.json";

export interface WrapPricingRow {
  /** Vehicle-size category shown to the client (e.g. "Sedan", "SUV"). */
  vehicleType: string;
  /** Coarse body-style grouping used elsewhere for photo/fitment fallbacks. */
  category: "car" | "suv" | "truck" | "van";
  exampleModel: string;
  /**
   * Reference figures for a full 3M 2080 series vinyl wrap on this vehicle
   * size. All three are pre-calculated in `data/wrap-size-pricing.json` — the
   * single source of truth an admin can edit without a code deploy — and are
   * returned as-is rather than recomputed here.
   *
   * If the business ever wants a live sqft-based formula instead, the totals
   * were derived as:
   *   estLow  = materialCost + areaSqFt * $3   (low labor rate)
   *   estHigh = materialCost + areaSqFt * $4   (high labor rate)
   * where `areaSqFt` is the wrappable surface area for the size class. The
   * stored totals are rounded, so they don't back out to one exact sqft — add
   * an `areaSqFt` column to the JSON before switching to a computed model.
   *
   * `null` marks types excluded from pricing (open-wheel race cars).
   */
  materialCost: number | null;
  estLow: number | null;
  estHigh: number | null;
}

const WRAP_PRICING_ROWS = wrapPricingData as WrapPricingRow[];

/**
 * Vehicle-size labels shared with the quote form's "Vehicle type / category"
 * dropdown and the homepage explorer, so every surface draws the same options
 * from one source of truth (`data/wrap-size-pricing.json`).
 */
export const WRAP_VEHICLE_TYPES: string[] = WRAP_PRICING_ROWS.map((r) => r.vehicleType);

/** True when `value` is a known (priceable-or-excluded) vehicle category. */
export function isKnownVehicleType(value: string): boolean {
  return WRAP_PRICING_ROWS.some((r) => r.vehicleType === value);
}

export interface PriceEstimate {
  notApplicable: false;
  /** Vehicle-size category name (the spec's "Category" column). */
  category: string;
  /** Representative model for the category (the spec's "Example" column). */
  example: string;
  materialCost: number;
  estLow: number;
  estHigh: number;
}

/** Stable reason codes; the UI maps each to localized copy. */
export type NotApplicableReason = "excluded" | "unmapped";

export interface PriceEstimateNotApplicable {
  notApplicable: true;
  category: string;
  reason: NotApplicableReason;
}

export type PriceEstimateResult = PriceEstimate | PriceEstimateNotApplicable;

/**
 * Look up the pre-calculated wrap estimate for a vehicle-size category.
 *
 * - A priced category returns its exact stored `materialCost` / `estLow` /
 *   `estHigh` — never a live recomputation.
 * - "Open Wheel" (or any row with a null total) returns an explicit excluded
 *   state rather than a price.
 * - An unrecognized category returns an "unmapped" state so callers can show a
 *   "contact us for a custom quote" fallback instead of erroring or showing $0.
 */
export function getPriceEstimate(vehicleCategory: string): PriceEstimateResult {
  const row = WRAP_PRICING_ROWS.find((r) => r.vehicleType === vehicleCategory);

  if (!row) {
    return { notApplicable: true, category: vehicleCategory, reason: "unmapped" };
  }

  if (row.materialCost === null || row.estLow === null || row.estHigh === null) {
    return { notApplicable: true, category: row.vehicleType, reason: "excluded" };
  }

  return {
    notApplicable: false,
    category: row.vehicleType,
    example: row.exampleModel,
    materialCost: row.materialCost,
    estLow: row.estLow,
    estHigh: row.estHigh,
  };
}

export function formatEstimateRange(estLow: number, estHigh: number): string {
  const fmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  return `${fmt.format(estLow)} – ${fmt.format(estHigh)}`;
}
