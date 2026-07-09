import type { Product } from "@/lib/commerce/types";

export interface SearchHit {
  product: Product;
  score: number;
}

/** Shape a real search backend (Algolia, Shopify predictive search) must satisfy. */
export interface SearchProvider {
  search(query: string, limit?: number): Promise<SearchHit[]>;
}
