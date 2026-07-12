import { describe, expect, it } from "vitest";
import { getPriceEstimate } from "@/lib/wrap-pricing";

/**
 * The single source of truth from the pricing spec. Every priced row is
 * asserted to match exactly — material cost plus the pre-calculated low/high
 * total (3M 2080 film + $3–$4/sq ft professional install).
 */
const PRICED_ROWS: Array<{
  category: string;
  example: string;
  materialCost: number;
  estLow: number;
  estHigh: number;
}> = [
  { category: "Micro", example: "Smart Fortwo", materialCost: 356, estLow: 730, estHigh: 860 },
  { category: "Cabriolet", example: "Mazda MX-5 Miata", materialCost: 578, estLow: 1250, estHigh: 1480 },
  { category: "Roadster", example: "Tesla Roadster / BMW Z4", materialCost: 578, estLow: 1250, estHigh: 1480 },
  { category: "Hyper", example: "Bugatti Chiron", materialCost: 635, estLow: 1385, estHigh: 1635 },
  { category: "Hatchback", example: "Honda Civic Hatchback", materialCost: 635, estLow: 1385, estHigh: 1635 },
  { category: "Sport", example: "Chevrolet Corvette", materialCost: 689, estLow: 1515, estHigh: 1790 },
  { category: "Coupe", example: "Ford Mustang", materialCost: 689, estLow: 1515, estHigh: 1790 },
  { category: "Muscle", example: "Dodge Challenger / Mustang GT", materialCost: 712, estLow: 1580, estHigh: 1870 },
  { category: "Sedan", example: "Toyota Camry", materialCost: 727, estLow: 1630, estHigh: 1930 },
  { category: "Off-Roader", example: "Jeep Wrangler", materialCost: 743, estLow: 1720, estHigh: 2045 },
  { category: "Wagon/Estate", example: "Subaru Outback", materialCost: 743, estLow: 1720, estHigh: 2045 },
  { category: "Crossover", example: "Honda CR-V / Toyota RAV4", materialCost: 743, estLow: 1720, estHigh: 2045 },
  { category: "Shooting Brake", example: "Porsche Panamera Sport Turismo", materialCost: 790, estLow: 1840, estHigh: 2190 },
  { category: "Coupe SUV", example: "BMW X6 / X4", materialCost: 837, estLow: 1960, estHigh: 2340 },
  { category: "SUV", example: "Jeep Grand Cherokee / Chevy Tahoe", materialCost: 912, estLow: 2110, estHigh: 2510 },
  { category: "MPV", example: "Chrysler Pacifica / Honda Odyssey", materialCost: 912, estLow: 2110, estHigh: 2510 },
  { category: "Pick-Up", example: "Ford F-150", materialCost: 981, estLow: 2255, estHigh: 2680 },
  { category: "Van", example: "Ford Transit (cargo)", materialCost: 1314, estLow: 2960, estHigh: 3515 },
  { category: "Limousine", example: "Lincoln Town Car / Cadillac XTS Limo", materialCost: 1486, estLow: 3435, estHigh: 4085 },
];

describe("getPriceEstimate", () => {
  it.each(PRICED_ROWS)(
    "returns exact spec values for $category",
    ({ category, example, materialCost, estLow, estHigh }) => {
      const result = getPriceEstimate(category);

      expect(result.notApplicable).toBe(false);
      if (result.notApplicable) return;

      expect(result).toEqual({
        notApplicable: false,
        category,
        example,
        materialCost,
        estLow,
        estHigh,
      });
    },
  );

  it("covers all 19 priced categories", () => {
    expect(PRICED_ROWS).toHaveLength(19);
  });

  it("excludes Open Wheel race cars from pricing", () => {
    const result = getPriceEstimate("Open Wheel");

    expect(result.notApplicable).toBe(true);
    if (!result.notApplicable) return;

    expect(result.category).toBe("Open Wheel");
    expect(result.reason).toBe("excluded");
    expect(result).not.toHaveProperty("estLow");
  });

  it("returns an unmapped fallback for an unrecognized vehicle type", () => {
    const result = getPriceEstimate("Submarine");

    expect(result.notApplicable).toBe(true);
    if (!result.notApplicable) return;

    expect(result.category).toBe("Submarine");
    expect(result.reason).toBe("unmapped");
  });
});
