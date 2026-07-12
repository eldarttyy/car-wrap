import { describe, expect, it } from "vitest";
import { VEHICLES, TYPE_CATEGORY, vehicleCategory } from "./data";
import { extractYear, priceBandForType, searchVehicles } from "./search";
import { WRAP_VEHICLE_TYPES } from "@/lib/wrap-pricing";

const ids = (query: string, options?: Parameters<typeof searchVehicles>[1]) =>
  searchVehicles(query, options).map((hit) => hit.vehicle.id);

describe("vehicle dataset", () => {
  it("has unique ids", () => {
    const seen = new Set(VEHICLES.map((v) => v.id));
    expect(seen.size).toBe(VEHICLES.length);
  });

  it("maps every entry to a known wrap-size type", () => {
    for (const vehicle of VEHICLES) {
      expect(WRAP_VEHICLE_TYPES, `${vehicle.id} type "${vehicle.type}"`).toContain(vehicle.type);
      expect(TYPE_CATEGORY[vehicle.type]).toBeDefined();
    }
  });

  it("has sane year ranges", () => {
    for (const vehicle of VEHICLES) {
      expect(vehicle.yearStart).toBeGreaterThanOrEqual(1900);
      expect(vehicle.yearEnd).toBeGreaterThanOrEqual(vehicle.yearStart);
    }
  });
});

describe("searchVehicles ranking", () => {
  it("puts the exact model first", () => {
    expect(ids("Tesla Model 3")[0]).toBe("tesla-model-3");
    expect(ids("Toyota Camry")[0]).toBe("toyota-camry");
  });

  it("matches a model without its make", () => {
    expect(ids("Civic")[0]).toBe("honda-civic");
  });

  it("returns a make's vehicles for a make-only query", () => {
    const hits = searchVehicles("Ford", { limit: 10 });
    expect(hits.length).toBeGreaterThan(3);
    for (const hit of hits) expect(hit.vehicle.make).toBe("Ford");
  });

  it("ranks an exact match above fuzzy alternatives", () => {
    const hits = searchVehicles("Camry");
    expect(hits[0].vehicle.id).toBe("toyota-camry");
    expect(hits[0].score).toBeGreaterThan(hits[1]?.score ?? 0);
  });

  it("keeps ambiguous names distinct (Mustang vs Mach-E)", () => {
    const results = ids("Mustang");
    expect(results).toContain("ford-mustang");
    expect(results).toContain("ford-mustang-mach-e");
    expect(results[0]).toBe("ford-mustang");
  });
});

describe("searchVehicles typo tolerance", () => {
  it("survives a missing space (tesla model3)", () => {
    expect(ids("tesla model3")[0]).toBe("tesla-model-3");
  });

  it("survives a transposition (modle 3)", () => {
    expect(ids("modle 3")).toContain("tesla-model-3");
  });

  it("survives a misspelled make (porche 911)", () => {
    expect(ids("porche 911")[0]).toBe("porsche-911");
  });

  it("survives a dropped letter (silvrado)", () => {
    expect(ids("silvrado")).toContain("chevrolet-silverado-1500");
  });

  it("matches make shorthand (chevy tahoe)", () => {
    expect(ids("chevy tahoe")[0]).toBe("chevrolet-tahoe");
  });

  it("matches aliases (miata, g-wagon)", () => {
    expect(ids("miata")[0]).toBe("mazda-mx-5-miata");
    expect(ids("g wagon")[0]).toBe("mercedes-benz-g-class");
  });

  it("rejects nonsense", () => {
    expect(searchVehicles("qzxvbn")).toHaveLength(0);
  });
});

describe("searchVehicles year handling", () => {
  it("extracts a year token", () => {
    expect(extractYear(["2022", "civic"])).toEqual({ year: 2022, rest: ["civic"] });
    expect(extractYear(["ram", "1500"])).toEqual({ rest: ["ram", "1500"] });
  });

  it("carries the year into hits (2022 Civic)", () => {
    const hits = searchVehicles("2022 Civic");
    expect(hits[0].vehicle.id).toBe("honda-civic");
    expect(hits[0].year).toBe(2022);
  });

  it("filters models not produced that year", () => {
    // Cybertruck production started 2024.
    expect(ids("2020 cybertruck ford f-150")).not.toContain("tesla-cybertruck");
    expect(ids("2018 challenger")).toContain("dodge-challenger");
  });

  it("still returns the model when the year is out of range", () => {
    const hits = searchVehicles("1980 Civic");
    expect(hits[0].vehicle.id).toBe("honda-civic");
  });

  it("treats model numbers that look like years correctly (911, 1500)", () => {
    expect(ids("porsche 911")[0]).toBe("porsche-911");
    expect(ids("ram 1500")[0]).toBe("ram-1500");
  });
});

describe("searchVehicles filters", () => {
  it("filters by category", () => {
    const hits = searchVehicles("toyota", { limit: 20, filters: { category: "truck" } });
    expect(hits.length).toBeGreaterThan(0);
    for (const hit of hits) expect(vehicleCategory(hit.vehicle)).toBe("truck");
  });

  it("filters by price band", () => {
    const hits = searchVehicles("ford", { limit: 20, filters: { priceBand: "premium" } });
    expect(hits.length).toBeGreaterThan(0);
    for (const hit of hits) expect(priceBandForType(hit.vehicle.type)).toBe("premium");
  });

  it("assigns every wrap-size type a price band except Open Wheel", () => {
    for (const type of WRAP_VEHICLE_TYPES) {
      if (type === "Open Wheel") {
        expect(priceBandForType(type)).toBeUndefined();
      } else {
        expect(priceBandForType(type)).toBeDefined();
      }
    }
  });
});

describe("searchVehicles performance", () => {
  it("stays fast enough for per-keystroke queries", () => {
    const queries = [
      "t", "te", "tes", "tesla", "tesla m", "tesla model 3",
      "2022 civic", "silverado", "chevy", "mustang", "porche 911",
      "grand cherokee", "modle y", "f150", "range rover sport",
    ];
    const start = performance.now();
    let total = 0;
    for (let round = 0; round < 20; round++) {
      for (const query of queries) total += searchVehicles(query).length;
    }
    const elapsed = performance.now() - start;
    expect(total).toBeGreaterThan(0);
    // 300 queries; budget well under the 100ms-per-keystroke target.
    expect(elapsed / (queries.length * 20)).toBeLessThan(5);
  });
});
