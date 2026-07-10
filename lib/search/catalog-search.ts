import type { FinishKey } from "@/lib/commerce/types";
import type { CatalogProduct, TintTech } from "@/lib/retail";
import { tokenScore } from "./local-provider";

export interface CatalogHit {
  product: CatalogProduct;
  score: number;
}

/** Grouping key for the results page — wraps fold by finish, tints by film tech. */
export type CatalogCategoryKey = `wrap.${FinishKey}` | `tint.${TintTech}`;

export function catalogCategoryKey(product: CatalogProduct): CatalogCategoryKey {
  return product.material === "wrap"
    ? `wrap.${product.finish ?? "gloss"}`
    : `tint.${product.tintTech ?? "dyed"}`;
}

/** Lowest offer price — what the card advertises and the price filter uses. */
export function bestPriceCents(product: CatalogProduct): number {
  return Math.min(...product.offers.map((offer) => offer.priceCents));
}

const FINISH_WORDS: Record<FinishKey, string[]> = {
  gloss: ["gloss", "glossy", "shiny"],
  matte: ["matte", "matt", "flat"],
  satin: ["satin", "eggshell"],
  chrome: ["chrome", "mirror", "metallic"],
  carbon: ["carbon", "fiber", "fibre", "weave"],
  colorShift: ["color-shift", "colorshift", "chameleon", "flip", "iridescent", "holographic"],
};

const TINT_TECH_WORDS: Record<TintTech, string[]> = {
  ceramic: ["ceramic", "nano-ceramic", "ir"],
  carbonTint: ["carbon"],
  dyed: ["dyed", "dye"],
};

function haystacks(product: CatalogProduct): { text: string; weight: number }[] {
  const entries: { text: string; weight: number }[] = [
    { text: product.title.toLowerCase(), weight: 1.5 },
    { text: product.brand.toLowerCase(), weight: 1.4 },
    { text: product.colorName.toLowerCase(), weight: 1.3 },
    ...product.keywords.map((word) => ({ text: word.toLowerCase(), weight: 1.1 })),
  ];
  if (product.material === "wrap") {
    entries.push({ text: "wrap wraps vinyl film", weight: 1.25 });
    if (product.finish) {
      entries.push({ text: FINISH_WORDS[product.finish].join(" "), weight: 1.25 });
    }
  } else {
    entries.push({ text: "tint tints window film shade", weight: 1.25 });
    if (product.tintTech) {
      entries.push({ text: TINT_TECH_WORDS[product.tintTech].join(" "), weight: 1.25 });
    }
    if (product.tintPercent !== undefined) {
      entries.push({ text: `${product.tintPercent}% ${product.tintPercent} vlt`, weight: 1.25 });
    }
  }
  return entries;
}

function scoreToken(token: string, entries: { text: string; weight: number }[]): number {
  let best = 0;
  for (const { text, weight } of entries) {
    for (const word of [text, ...text.split(/\s+/)]) {
      best = Math.max(best, tokenScore(token, word) * weight);
    }
  }
  return best;
}

/**
 * Scores a product against a free-text query ("matte black", "ceramic 35%",
 * "3m wrap"). Every query token must land somewhere (AND semantics) or the
 * product is dropped; an empty query matches everything for browse mode.
 */
export function scoreCatalogProduct(query: string, product: CatalogProduct): number {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 0.001;
  const entries = haystacks(product);
  let total = 0;
  for (const token of tokens) {
    const score = scoreToken(token, entries);
    if (score <= 0) return 0;
    total += score;
  }
  return total / tokens.length;
}

export function searchCatalog(query: string, products: CatalogProduct[]): CatalogHit[] {
  return products
    .map((product) => ({ product, score: scoreCatalogProduct(query, product) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score);
}
