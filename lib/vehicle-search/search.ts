import { getPriceEstimate } from "@/lib/wrap-pricing";
import { VEHICLES, vehicleCategory } from "./data";
import type {
  PriceBand,
  VehicleEntry,
  VehicleHit,
  VehicleSearchFilters,
} from "./types";

const CURRENT_YEAR = new Date().getFullYear();

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const squash = (text: string): string => normalize(text).replace(/ /g, "");

/** Shorthand makes buyers type that aren't prefixes of the real make name. */
const MAKE_ALIASES: Record<string, string> = {
  chevy: "chevrolet",
  vw: "volkswagen",
  bimmer: "bmw",
  beemer: "bmw",
};

interface WeightedToken {
  token: string;
  weight: number;
}

interface IndexedVehicle {
  entry: VehicleEntry;
  tokens: WeightedToken[];
  /** Separator-free strings so "model3" matches "Model 3". */
  squashed: string[];
  modelSquash: string;
  fullSquash: string;
}

/**
 * Built once at module load; searches scan it linearly. ~400 entries × a
 * handful of tokens keeps a full scan well under a millisecond — no external
 * search service needed at this dataset size (see note in ./data.ts).
 */
const INDEX: IndexedVehicle[] = VEHICLES.map((entry) => {
  const tokens: WeightedToken[] = [];
  for (const token of normalize(entry.make).split(" ")) {
    tokens.push({ token, weight: 1 });
  }
  for (const token of normalize(entry.model).split(" ")) {
    tokens.push({ token, weight: 1.2 });
  }
  for (const alias of entry.aliases ?? []) {
    for (const token of normalize(alias).split(" ")) {
      tokens.push({ token, weight: 1.15 });
    }
  }
  // Size type as a low-weight haystack so "suv" or "pickup" style queries work.
  for (const token of normalize(entry.type).split(" ")) {
    tokens.push({ token, weight: 0.7 });
  }
  const modelSquash = squash(entry.model);
  const fullSquash = squash(`${entry.make} ${entry.model}`);
  const squashed = [
    fullSquash,
    modelSquash,
    ...(entry.aliases ?? []).flatMap((alias) => [squash(alias), squash(`${entry.make} ${alias}`)]),
  ];
  return { entry, tokens, squashed, modelSquash, fullSquash };
});

/**
 * Damerau-Levenshtein (adjacent swaps count as one edit, so "modle" is one
 * typo from "model"), capped at `max` — returns max + 1 once it can't stay
 * within budget.
 */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prevPrev: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      let cost =
        a[i - 1] === b[j - 1]
          ? prev[j - 1]
          : 1 + Math.min(prev[j], next[j - 1], prev[j - 1]);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cost = Math.min(cost, prevPrev[j - 2] + 1);
      }
      next[j] = cost;
      rowMin = Math.min(rowMin, cost);
    }
    if (rowMin > max) return max + 1;
    prevPrev = prev;
    prev = next;
  }
  return prev[b.length];
}

/** Typo budget: none for short tokens, 1 for 4–5 chars, 2 beyond. */
const typoBudget = (length: number): number => (length >= 6 ? 2 : length >= 4 ? 1 : 0);

/** Relevance of one query token against one index token: exact > prefix > substring > fuzzy. */
function tokenMatch(queryToken: string, token: string): number {
  if (queryToken === token) return 1;
  if (token.startsWith(queryToken)) return 0.7 + 0.3 * (queryToken.length / token.length);
  if (queryToken.length >= 3 && token.includes(queryToken)) return 0.55;
  const budget = typoBudget(queryToken.length);
  if (budget > 0) {
    // Also try the token's prefix so a typo'd partial word still matches
    // ("silvrad" → "silverado").
    const distance = Math.min(
      editDistance(queryToken, token, budget),
      editDistance(queryToken, token.slice(0, queryToken.length + 1), budget),
    );
    if (distance <= budget) return 0.5 - 0.12 * distance;
  }
  return 0;
}

/** Same idea against squashed names, catching missing separators ("model3", "cr v"). */
function squashMatch(queryToken: string, squashed: string): number {
  if (queryToken === squashed) return 1;
  if (squashed.startsWith(queryToken)) return 0.65 + 0.3 * (queryToken.length / squashed.length);
  if (queryToken.length >= 4 && squashed.includes(queryToken)) return 0.5;
  if (queryToken.length >= 5) {
    const budget = typoBudget(queryToken.length);
    const distance = Math.min(
      editDistance(queryToken, squashed, budget),
      editDistance(queryToken, squashed.slice(0, queryToken.length + 1), budget),
    );
    if (distance <= budget) return 0.45 - 0.1 * distance;
  }
  return 0;
}

/**
 * AND semantics: every query token must land somewhere on the vehicle or the
 * whole vehicle is rejected. Exact/prefix/fuzzy tiers plus popularity and
 * still-in-production nudges produce the final ranking.
 */
function scoreVehicle(queryTokens: string[], indexed: IndexedVehicle): number {
  let total = 0;
  for (const queryToken of queryTokens) {
    let best = 0;
    for (const { token, weight } of indexed.tokens) {
      best = Math.max(best, tokenMatch(queryToken, token) * weight);
    }
    for (const squashed of indexed.squashed) {
      best = Math.max(best, squashMatch(queryToken, squashed));
    }
    if (best <= 0) return 0;
    total += best;
  }
  let score = total / queryTokens.length;

  const joined = queryTokens.join("");
  if (joined === indexed.fullSquash || joined === indexed.modelSquash) {
    score += 0.5;
  } else if (indexed.fullSquash.startsWith(joined) || indexed.modelSquash.startsWith(joined)) {
    score += 0.2;
  }

  score += indexed.entry.popularity * 0.04;
  if (indexed.entry.yearEnd >= CURRENT_YEAR) score += 0.02;
  return score;
}

/** Pulls a model year ("2022 Civic") out of the query tokens. */
export function extractYear(tokens: string[]): { year?: number; rest: string[] } {
  for (let i = 0; i < tokens.length; i++) {
    if (!/^(19|20)\d{2}$/.test(tokens[i])) continue;
    const year = Number(tokens[i]);
    if (year >= 1900 && year <= CURRENT_YEAR + 1) {
      return { year, rest: [...tokens.slice(0, i), ...tokens.slice(i + 1)] };
    }
  }
  return { rest: tokens };
}

/**
 * Price band over the wrap-estimate midpoint for this size type. Thresholds
 * sit at the natural gaps in data/wrap-size-pricing.json: compacts/coupes,
 * then mainstream sedans/SUVs, then trucks/vans/limos.
 */
export function priceBandForType(type: string): PriceBand | undefined {
  const estimate = getPriceEstimate(type);
  if (estimate.notApplicable) return undefined;
  const mid = (estimate.estLow + estimate.estHigh) / 2;
  return mid < 700 ? "budget" : mid <= 950 ? "mid" : "premium";
}

function matchesFilters(entry: VehicleEntry, filters?: VehicleSearchFilters): boolean {
  if (!filters) return true;
  if (filters.category && vehicleCategory(entry) !== filters.category) return false;
  if (filters.priceBand && priceBandForType(entry.type) !== filters.priceBand) return false;
  return true;
}

const byRelevance = (a: VehicleHit, b: VehicleHit): number =>
  b.score - a.score ||
  b.vehicle.popularity - a.vehicle.popularity ||
  a.vehicle.make.localeCompare(b.vehicle.make) ||
  a.vehicle.model.localeCompare(b.vehicle.model);

export interface VehicleSearchOptions {
  limit?: number;
  filters?: VehicleSearchFilters;
}

export function searchVehicles(query: string, options: VehicleSearchOptions = {}): VehicleHit[] {
  const { limit = 6, filters } = options;
  const normalized = normalize(query);
  if (!normalized) return [];

  const { year, rest } = extractYear(normalized.split(" "));
  const queryTokens = rest.map((token) => MAKE_ALIASES[token] ?? token);

  // Year-only query: browse popular vehicles produced that year.
  if (queryTokens.length === 0 && year !== undefined) {
    return VEHICLES.filter(
      (entry) =>
        entry.yearStart <= year && year <= entry.yearEnd && matchesFilters(entry, filters),
    )
      .map((entry) => ({ vehicle: entry, score: 0.01 + entry.popularity * 0.04, year }))
      .sort(byRelevance)
      .slice(0, limit);
  }

  const score = (withYear: boolean): VehicleHit[] => {
    const hits: VehicleHit[] = [];
    for (const indexed of INDEX) {
      if (!matchesFilters(indexed.entry, filters)) continue;
      if (
        withYear &&
        year !== undefined &&
        (year < indexed.entry.yearStart || year > indexed.entry.yearEnd)
      ) {
        continue;
      }
      const value = scoreVehicle(queryTokens, indexed);
      if (value > 0) hits.push({ vehicle: indexed.entry, score: value, year });
    }
    return hits;
  };

  let hits = score(true);
  // A year outside the model's production run shouldn't hide the model —
  // drop the year constraint rather than returning nothing.
  if (hits.length === 0 && year !== undefined) hits = score(false);

  return hits.sort(byRelevance).slice(0, limit);
}
