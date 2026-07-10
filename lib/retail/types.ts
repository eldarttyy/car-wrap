import type { FinishKey } from "@/lib/commerce/types";

export type RetailerId =
  | "amazon"
  | "metro-restyling"
  | "teckwrap"
  | "vvivid"
  | "rvinyl"
  | "lexen"
  | "motoshield"
  | "walmart";

export const RETAILER_NAMES: Record<RetailerId, string> = {
  amazon: "Amazon",
  "metro-restyling": "Metro Restyling",
  teckwrap: "TeckWrap",
  vvivid: "VViViD",
  rvinyl: "Rvinyl",
  lexen: "Lexen",
  motoshield: "MotoShield Pro",
  walmart: "Walmart",
};

/** A vinyl wrap listing sold by an external retailer — checkout happens on their site. */
export interface RetailProduct {
  id: string;
  brand: string;
  title: string;
  retailer: RetailerId;
  /** Deep link to the listing on the retailer's site. */
  url: string;
  priceCents: number;
  rating: number;
  reviewCount: number;
  colorName: string;
  colorHex: string;
  finish: FinishKey;
  size: string;
  material: string;
  description: string;
  /**
   * Optional real product photo (host must be allowed in next.config images).
   * When absent or broken, the card falls back to an on-brand color preview.
   */
  imageUrl?: string;
}

export type MaterialType = "wrap" | "tint";

/** Tint film construction — determines heat rejection and fade resistance. */
export type TintTech = "ceramic" | "carbonTint" | "dyed";

export const TINT_PERCENTS = [5, 20, 35, 50] as const;
export type TintPercent = (typeof TINT_PERCENTS)[number];

/** One seller's listing of a catalog product — the Buy link goes to their site. */
export interface SellerOffer {
  retailer: RetailerId;
  /** Deep link to the listing on the seller's official site. */
  url: string;
  priceCents: number;
  /** Roll/kit size this price is for, when sellers stock different cuts. */
  size?: string;
}

/**
 * A wrap or tint film sold by multiple sellers — powers the search results
 * page and its price-comparison view. Wraps carry `finish`; tints carry
 * `tintTech` + `tintPercent` (VLT).
 */
export interface CatalogProduct {
  id: string;
  material: MaterialType;
  brand: string;
  title: string;
  colorName: string;
  colorHex: string;
  finish?: FinishKey;
  tintTech?: TintTech;
  tintPercent?: TintPercent;
  rating: number;
  reviewCount: number;
  size: string;
  materialSpec: string;
  description: string;
  /** Extra search keywords beyond title/brand/color (e.g. "vlt", "stealth"). */
  keywords: string[];
  offers: SellerOffer[];
}

export interface CompareCatalog {
  /** ISO date the curated prices/links were last checked against sellers. */
  pricesVerifiedAt: string;
  products: CatalogProduct[];
}

export interface RetailProvider {
  listWraps(): Promise<RetailProduct[]>;
  /** Full wrap + tint comparison catalog for the search results page. */
  listCatalog(): Promise<CompareCatalog>;
}
