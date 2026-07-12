/** One row of data/vehicles.json — the locally cached vehicle database. */
export interface VehicleEntry {
  id: string;
  make: string;
  model: string;
  yearStart: number;
  yearEnd: number;
  /** Wrap-size type from data/wrap-size-pricing.json (drives price estimates). */
  type: string;
  /** 0–3; higher = more common on US roads, used as a ranking tiebreak. */
  popularity: number;
  /** Alternate names buyers search by ("Miata", "G-Wagon"). */
  aliases?: string[];
}

export interface VehicleHit {
  vehicle: VehicleEntry;
  score: number;
  /** Model year parsed out of the query ("2022 Civic"), passed to the quote prefill. */
  year?: number;
}

/** Broad size buckets shared with data/wrap-size-pricing.json's `category`. */
export type VehicleCategory = "car" | "suv" | "truck" | "van";

/** Price bands over the wrap estimate midpoint for the search price filter. */
export type PriceBand = "budget" | "mid" | "premium";

export interface VehicleSearchFilters {
  category?: VehicleCategory;
  priceBand?: PriceBand;
}
