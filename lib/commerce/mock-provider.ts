import type {
  CommerceProvider,
  Product,
  ProductListResult,
  ProductQuery,
} from "./types";
import { productMatchesFitment } from "@/lib/fitment/data";
import seedProducts from "@/data/seed-products.json";

const ALL_PRODUCTS = seedProducts as unknown as Product[];

function matchesQuery(product: Product, query?: ProductQuery): boolean {
  if (!query) return true;
  if (query.category && query.category !== "all" && product.category !== query.category) {
    return false;
  }
  if (query.fitment && !productMatchesFitment(product, query.fitment)) {
    return false;
  }
  if (query.finish && !product.variants.some((v) => v.finish === query.finish)) {
    return false;
  }
  if (query.colorHex && !product.variants.some((v) => v.colorHex.toLowerCase() === query.colorHex!.toLowerCase())) {
    return false;
  }
  return true;
}

export class MockCommerceProvider implements CommerceProvider {
  async listProducts(query?: ProductQuery): Promise<ProductListResult> {
    const filtered = ALL_PRODUCTS.filter((p) => matchesQuery(p, query));
    const page = query?.page ?? 1;
    const pageSize = query?.pageSize ?? 8;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);
    return { items, total: filtered.length, page, pageSize };
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    return ALL_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }

  async listFeatured(): Promise<Product[]> {
    return ALL_PRODUCTS.filter((p) => p.featured);
  }

  async listAllForSearch(): Promise<Product[]> {
    return ALL_PRODUCTS;
  }
}

export const commerce = new MockCommerceProvider();
