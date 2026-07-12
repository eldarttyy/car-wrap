import vehiclesData from "@/data/vehicles.json";
import wrapPricingData from "@/data/wrap-size-pricing.json";
import type { VehicleCategory, VehicleEntry } from "./types";

/**
 * The locally cached vehicle database. Seeded by
 * scripts/generate-seed-vehicles.mjs and refreshed from the NHTSA vPIC API by
 * scripts/refresh-vehicle-data.mjs — the app never queries an external API at
 * request time. At ~400 entries a flat in-memory scan stays well under 1ms;
 * if a refresh ever pushes this past a few thousand entries, move search to a
 * dedicated index service (Meilisearch/Algolia) instead of scanning client-side.
 */
export const VEHICLES: VehicleEntry[] = (
  vehiclesData as { vehicles: VehicleEntry[] }
).vehicles;

/** Wrap-size type ("Sedan", "Coupe SUV", …) → broad category ("car"/"suv"/"truck"/"van"). */
export const TYPE_CATEGORY: Record<string, VehicleCategory> = Object.fromEntries(
  (wrapPricingData as { vehicleType: string; category: VehicleCategory }[]).map((row) => [
    row.vehicleType,
    row.category,
  ]),
);

export function vehicleCategory(entry: VehicleEntry): VehicleCategory {
  return TYPE_CATEGORY[entry.type] ?? "car";
}

const byMakeModel = new Map<string, VehicleEntry>(
  VEHICLES.map((entry) => [`${entry.make}|${entry.model}`, entry]),
);

export function getVehicleEntry(make: string, model: string): VehicleEntry | undefined {
  return byMakeModel.get(`${make}|${model}`);
}
