import type { CompareCatalog, RetailProduct, RetailProvider } from "./types";
import retailWraps from "@/data/retail-wraps.json";
import compareCatalog from "@/data/compare-catalog.json";

/**
 * Data approach: Option B (curated static catalog) + Option C (retailer deep links).
 *
 * `data/retail-wraps.json` is a hand-maintained list of real retailer listings —
 * edit that file to add/remove products or refresh prices. Buy actions deep-link
 * to the retailer, since carts can't be merged across sites.
 *
 * Option A swap point: replace this class with an implementation backed by the
 * Amazon Product Advertising API (or a retailer feed) that satisfies
 * `RetailProvider` — no UI changes needed.
 */
export class StaticRetailProvider implements RetailProvider {
  async listWraps(): Promise<RetailProduct[]> {
    // Mimic network latency so the page's loading skeleton is exercised.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return retailWraps as RetailProduct[];
  }

  async listCatalog(): Promise<CompareCatalog> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return compareCatalog as CompareCatalog;
  }
}

export const retail = new StaticRetailProvider();
