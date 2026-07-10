import type { Product } from "@/lib/commerce/types";
import type { SearchHit, SearchProvider } from "./types";
import { commerce } from "@/lib/commerce";

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

export function tokenScore(query: string, token: string): number {
  if (!token) return 0;
  if (token.includes(query)) return 1 - query.length / (token.length + query.length);
  const distance = levenshtein(query, token.slice(0, query.length + 2));
  const tolerance = Math.max(1, Math.floor(query.length / 4));
  if (distance <= tolerance) return 0.5 - distance * 0.1;
  return 0;
}

function scoreProduct(query: string, product: Product): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const haystacks: { text: string; weight: number }[] = [
    { text: product.title.toLowerCase(), weight: 1.5 },
    { text: product.category.toLowerCase(), weight: 1 },
    ...product.tags.map((tag) => ({ text: tag.toLowerCase(), weight: 1.1 })),
  ];
  let best = 0;
  for (const { text, weight } of haystacks) {
    for (const word of [text, ...text.split(/\s+/)]) {
      best = Math.max(best, tokenScore(q, word) * weight);
    }
  }
  return best;
}

export class LocalSearchProvider implements SearchProvider {
  async search(query: string, limit = 10): Promise<SearchHit[]> {
    if (!query.trim()) return [];
    const products = await commerce.listAllForSearch();
    return products
      .map((product) => ({ product, score: scoreProduct(query, product) }))
      .filter((hit) => hit.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}

export const search = new LocalSearchProvider();
