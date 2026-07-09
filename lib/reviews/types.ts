export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
}

/** Shape a real reviews backend (Shopify product reviews, Yotpo, Judge.me) must satisfy. */
export interface ReviewProvider {
  listByProduct(productId: string): Promise<Review[]>;
}
