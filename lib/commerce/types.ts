export type FinishKey =
  | "gloss"
  | "matte"
  | "satin"
  | "chrome"
  | "carbon"
  | "colorShift";

export type VehicleType =
  | "car"
  | "truck"
  | "suv-van"
  | "motorcycle"
  | "boat";

export type ProductCategory = VehicleType | "tint" | "tools";

export interface FitmentRule {
  make: string;
  models: string[];
  yearStart: number;
  yearEnd: number;
}

export interface ProductVariant {
  id: string;
  finish: FinishKey;
  colorName: string;
  colorHex: string;
  /** Restricts this color/finish to a subset of the vehicles the product otherwise fits (e.g. a color only offered on newer model years). Omitted/empty means it's available for every fitment the product matches. */
  fitment?: FitmentRule[];
}

export interface BeforeAfter {
  before: string;
  after: string;
  label: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  category: ProductCategory;
  vehicleType: VehicleType | null;
  shortDescription: string;
  description: string;
  highlights: string[];
  basePrice: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  fitment: FitmentRule[] | null;
  baseImage: string;
  variants: ProductVariant[];
  featured?: boolean;
  beforeAfter?: BeforeAfter;
}

export interface ProductQuery {
  category?: ProductCategory | "all";
  fitment?: { make?: string; model?: string; year?: number };
  finish?: FinishKey;
  colorHex?: string;
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * Shape every real backend (Shopify Storefront API, Medusa) must satisfy.
 * Swapping providers means implementing this interface, not touching UI.
 */
export interface CommerceProvider {
  listProducts(query?: ProductQuery): Promise<ProductListResult>;
  getProductBySlug(slug: string): Promise<Product | null>;
  listFeatured(): Promise<Product[]>;
  listAllForSearch(): Promise<Product[]>;
}
