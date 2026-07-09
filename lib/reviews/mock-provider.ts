import type { Review, ReviewProvider } from "./types";
import seedReviews from "@/data/seed-reviews.json";

const ALL_REVIEWS = seedReviews as Review[];

export class MockReviewProvider implements ReviewProvider {
  async listByProduct(productId: string): Promise<Review[]> {
    return ALL_REVIEWS.filter((r) => r.productId === productId).sort((a, b) =>
      a.date < b.date ? 1 : -1,
    );
  }
}

export const reviews = new MockReviewProvider();
