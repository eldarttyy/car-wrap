import carTypesData from "@/data/car-types.json";
import { BODY_STYLE_PHOTOS, STUDIO_COLOR_PALETTE, type BodyStyleKey } from "@/lib/vehicle-photos";
import type { Product, ProductCategory, VehicleType } from "@/lib/commerce/types";

export interface CarTypeRow {
  id: string;
  carType: string;
  brand: string;
  model: string;
  popularityNote: string;
  bodyStyle: BodyStyleKey;
  basePrice: number;
  /**
   * All 20 seed rows are currently `false` — every one falls back to the
   * closest of the 5 existing generic body-style photos (car/suv/truck/van).
   * Reusing "car" as a stand-in for something as visually distinct as an
   * open-wheel racer or hypercar is a placeholder, not a real match. Flip
   * this to `true` per-row once a dedicated stock/wrapped photo pair for
   * that exact make/model is sourced and wired into `bodyStyle`.
   */
  hasRealPhoto: boolean;
}

const CAR_TYPE_ROWS = carTypesData as CarTypeRow[];

/** Display-only overrides where the Step 1 category label differs from the data's `carType` value. */
export const CAR_TYPE_DISPLAY_LABEL: Record<string, string> = {
  MPV: "MPV/Minivan",
};

const BODY_STYLE_CATEGORY: Record<BodyStyleKey, { category: ProductCategory; vehicleType: VehicleType }> = {
  car: { category: "car", vehicleType: "car" },
  suv: { category: "suv-van", vehicleType: "suv-van" },
  truck: { category: "truck", vehicleType: "truck" },
  van: { category: "suv-van", vehicleType: "suv-van" },
  motorcycle: { category: "motorcycle", vehicleType: "motorcycle" },
};

/** Cycled deterministically by row index so every build gets a distinct accent color. */
const ACCENT_INDICES = [3, 4, 5, 6]; // Racing Red, Cobalt Blue, British Racing Green, Sunset Orange

/** Car-type categories in the fixed order they should appear in the Step 1 grid. */
export const CAR_TYPE_CATEGORIES: string[] = Array.from(new Set(CAR_TYPE_ROWS.map((r) => r.carType)));

export function getModelsForType(carType: string): CarTypeRow[] {
  return CAR_TYPE_ROWS.filter((r) => r.carType === carType);
}

export function getCarTypeRow(id: string): CarTypeRow | undefined {
  return CAR_TYPE_ROWS.find((r) => r.id === id);
}

/**
 * Builds a full `Product` so it satisfies `useCart().addItem`'s type, even
 * though these are explorer-only mock builds, not retailer catalog items.
 */
export function buildExplorerProduct(row: CarTypeRow): Product {
  const { photo } = BODY_STYLE_PHOTOS[row.bodyStyle];
  const { category, vehicleType } = BODY_STYLE_CATEGORY[row.bodyStyle];
  const rowIndex = CAR_TYPE_ROWS.findIndex((r) => r.id === row.id);
  const accent = STUDIO_COLOR_PALETTE[ACCENT_INDICES[rowIndex % ACCENT_INDICES.length]];
  const title = `${row.brand} ${row.model}`;

  return {
    id: row.id,
    slug: row.id,
    title,
    category,
    vehicleType,
    shortDescription: row.popularityNote,
    description: row.popularityNote,
    highlights: [row.popularityNote],
    basePrice: row.basePrice,
    rating: 4.6,
    reviewCount: 0,
    tags: [row.carType.toLowerCase(), row.brand.toLowerCase(), row.model.toLowerCase()],
    fitment: null,
    baseImage: photo,
    variants: [
      { id: `${row.id}-gloss`, finish: "gloss", colorName: "Jet Black", colorHex: "#0a0a0a" },
      { id: `${row.id}-matte`, finish: "matte", colorName: "Gunmetal Gray", colorHex: "#6b7280" },
      { id: `${row.id}-satin`, finish: "satin", colorName: accent.name, colorHex: accent.hex },
      { id: `${row.id}-chrome`, finish: "chrome", colorName: "Champagne Silver", colorHex: "#c9c4ba" },
    ],
    featured: false,
    beforeAfter: { before: photo, after: photo, label: title },
  };
}
