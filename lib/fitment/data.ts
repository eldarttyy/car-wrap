import type { FitmentRule, Product, ProductVariant } from "@/lib/commerce/types";

export interface FitmentSelection {
  make?: string;
  model?: string;
  year?: number;
}

interface MakeEntry {
  make: string;
  models: { model: string; yearStart: number; yearEnd: number }[];
}

export const fitmentCatalog: MakeEntry[] = [
  {
    make: "Tesla",
    models: [
      { model: "Model 3", yearStart: 2018, yearEnd: 2026 },
      { model: "Model Y", yearStart: 2020, yearEnd: 2026 },
    ],
  },
  {
    make: "Ford",
    models: [
      { model: "F-150", yearStart: 2015, yearEnd: 2026 },
      { model: "Mustang", yearStart: 2015, yearEnd: 2026 },
      { model: "Bronco", yearStart: 2021, yearEnd: 2026 },
    ],
  },
  {
    make: "Chevrolet",
    models: [
      { model: "Silverado", yearStart: 2019, yearEnd: 2026 },
      { model: "Camaro", yearStart: 2016, yearEnd: 2024 },
    ],
  },
  {
    make: "Jeep",
    models: [{ model: "Wrangler", yearStart: 2018, yearEnd: 2026 }],
  },
  {
    make: "Toyota",
    models: [
      { model: "Tacoma", yearStart: 2016, yearEnd: 2026 },
      { model: "4Runner", yearStart: 2010, yearEnd: 2026 },
    ],
  },
  {
    make: "Honda",
    models: [
      { model: "Civic", yearStart: 2016, yearEnd: 2026 },
      { model: "Ridgeline", yearStart: 2017, yearEnd: 2026 },
    ],
  },
  {
    make: "BMW",
    models: [{ model: "3 Series", yearStart: 2019, yearEnd: 2026 }],
  },
  {
    make: "Mercedes-Benz",
    models: [{ model: "Sprinter", yearStart: 2019, yearEnd: 2026 }],
  },
  {
    make: "Dodge",
    models: [{ model: "Challenger", yearStart: 2015, yearEnd: 2023 }],
  },
  {
    make: "RAM",
    models: [{ model: "1500", yearStart: 2019, yearEnd: 2026 }],
  },
  {
    make: "Subaru",
    models: [{ model: "WRX", yearStart: 2015, yearEnd: 2026 }],
  },
  {
    make: "Harley-Davidson",
    models: [{ model: "Street Glide", yearStart: 2014, yearEnd: 2026 }],
  },
  {
    make: "Yamaha",
    models: [{ model: "YZF-R1", yearStart: 2015, yearEnd: 2026 }],
  },
  {
    make: "Boston Whaler",
    models: [{ model: "Outrage 230", yearStart: 2016, yearEnd: 2026 }],
  },
];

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
