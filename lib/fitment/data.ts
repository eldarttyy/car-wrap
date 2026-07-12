import type { FitmentRule, Product, ProductVariant } from "@/lib/commerce/types";
import { VEHICLES } from "@/lib/vehicle-search/data";

export interface FitmentSelection {
  make?: string;
  model?: string;
  year?: number;
}

interface MakeEntry {
  make: string;
  models: { model: string; yearStart: number; yearEnd: number }[];
}

/**
 * Make → model → year chains derived from the cached vehicle database
 * (data/vehicles.json) instead of a hand-maintained list, so the home
 * configurator and the header vehicle search offer the same catalog.
 */
export const fitmentCatalog: MakeEntry[] = (() => {
  const byMake = new Map<string, MakeEntry>();
  for (const vehicle of VEHICLES) {
    let entry = byMake.get(vehicle.make);
    if (!entry) {
      entry = { make: vehicle.make, models: [] };
      byMake.set(vehicle.make, entry);
    }
    entry.models.push({
      model: vehicle.model,
      yearStart: vehicle.yearStart,
      yearEnd: vehicle.yearEnd,
    });
  }
  return [...byMake.values()];
})();

export function getMakes(): string[] {
  return fitmentCatalog.map((entry) => entry.make);
}

export function getModels(make: string): string[] {
  return fitmentCatalog.find((entry) => entry.make === make)?.models.map((m) => m.model) ?? [];
}

export function getYears(make: string, model: string): number[] {
  const entry = fitmentCatalog
    .find((e) => e.make === make)
    ?.models.find((m) => m.model === model);
  if (!entry) return [];
  const years: number[] = [];
  for (let y = entry.yearEnd; y >= entry.yearStart; y--) years.push(y);
  return years;
}

export function matchesFitment(rules: FitmentRule[] | null, selection: FitmentSelection): boolean {
  if (!rules || rules.length === 0) return true;
  if (!selection.make) return true;
  return rules.some((rule) => {
    if (rule.make !== selection.make) return false;
    if (selection.model && !rule.models.includes(selection.model)) return false;
    if (selection.year && (selection.year < rule.yearStart || selection.year > rule.yearEnd)) {
      return false;
    }
    return true;
  });
}

export function productMatchesFitment(product: Product, selection: FitmentSelection): boolean {
  return matchesFitment(product.fitment, selection);
}

/**
 * Colors/finishes are only valid for a fitment if the variant has no fitment
 * rules of its own (inherits the product's fitment) or its rules explicitly
 * cover the selection. Used to hide swatches that don't fit the matched vehicle.
 */
export function variantsForFitment(product: Product, selection: FitmentSelection): ProductVariant[] {
  if (!selection.make) return product.variants;
  return product.variants.filter((v) => matchesFitment(v.fitment ?? null, selection));
}
