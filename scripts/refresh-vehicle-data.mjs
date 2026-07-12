/**
 * Refreshes data/vehicles.json from the NHTSA vPIC API (free, no API key):
 * https://vpic.nhtsa.dot.gov/api/
 *
 * For every make already in the dataset it pulls the full model list per
 * vehicle type (passenger car / MPV / truck) and appends models we don't
 * have yet. Curated seed entries are never modified — their wrap-size type,
 * year range, popularity, and aliases are hand-checked and stay the source
 * of truth. New models get a conservative default year range and a size
 * type inferred from the vPIC vehicle type plus model-name keywords; review
 * the reported additions and fix up `type`/years before committing.
 *
 * Run: node scripts/refresh-vehicle-data.mjs [--dry-run]
 *
 * The app itself never calls vPIC — searches always run against the local
 * JSON cache, so an API outage only delays refreshes, never breaks search.
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "data", "vehicles.json");

const API_BASE = "https://vpic.nhtsa.dot.gov/api/vehicles";
const CURRENT = new Date().getFullYear();
const DRY_RUN = process.argv.includes("--dry-run");

/** vPIC vehicle type → default wrap-size type when no keyword rule matches. */
const VPIC_TYPES = [
  { vpic: "passenger car", fallback: "Sedan" },
  { vpic: "multipurpose passenger vehicle (mpv)", fallback: "Crossover" },
  { vpic: "truck", fallback: "Pick-Up" },
];

/** Model-name keywords that refine the wrap-size type, checked in order. */
const KEYWORD_RULES = [
  [/van|transit|sprinter|promaster|savana|express|metris|nv[0-9]/i, "Van"],
  [/\bcab\b|pick|f-?[1-4]50|silverado|sierra|tundra|tacoma|ranger|frontier|colorado|canyon|ridgeline|gladiator|titan|maverick/i, "Pick-Up"],
  [/wrangler|bronco(?! sport)|defender|land cruiser|g-class|4x4/i, "Off-Roader"],
  [/convertible|cabrio|spyder|roadster/i, "Cabriolet"],
  [/coupe/i, "Coupe"],
  [/wagon|estate|avant|touring/i, "Wagon/Estate"],
  [/hatch/i, "Hatchback"],
  [/minivan|caravan|odyssey|sienna|pacifica|carnival|sedona|quest/i, "MPV"],
];

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

async function fetchModels(make, vpicType) {
  const url = `${API_BASE}/GetModelsForMakeYear/make/${encodeURIComponent(make)}/vehicletype/${encodeURIComponent(vpicType)}?format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`vPIC ${res.status} for ${make} / ${vpicType}`);
  const body = await res.json();
  return (body.Results ?? []).map((row) => row.Model_Name?.trim()).filter(Boolean);
}

function inferType(model, fallback) {
  for (const [pattern, type] of KEYWORD_RULES) {
    if (pattern.test(model)) return type;
  }
  return fallback;
}

const data = JSON.parse(readFileSync(DATA_FILE, "utf8"));
const makes = [...new Set(data.vehicles.map((v) => v.make))];
const known = new Set(
  data.vehicles.flatMap((v) => [
    normalize(`${v.make}${v.model}`),
    ...(v.aliases ?? []).map((a) => normalize(`${v.make}${a}`)),
  ]),
);

const added = [];
for (const make of makes) {
  for (const { vpic, fallback } of VPIC_TYPES) {
    let models;
    try {
      models = await fetchModels(make, vpic);
    } catch (err) {
      console.warn(`skip ${make} / ${vpic}: ${err.message}`);
      continue;
    }
    for (const model of models) {
      const key = normalize(`${make}${model}`);
      if (known.has(key)) continue;
      known.add(key);
      added.push({
        id: slugify(`${make} ${model}`),
        make,
        model,
        // vPIC doesn't expose production years without per-year queries;
        // default to the modern era and hand-correct notable additions.
        yearStart: 2000,
        yearEnd: CURRENT,
        type: inferType(model, fallback),
        popularity: 0,
      });
    }
    // Be polite to the free government API.
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  console.log(`checked ${make}`);
}

if (added.length === 0) {
  console.log("No new models found — dataset already up to date.");
  process.exit(0);
}

console.log(`\nNew models from vPIC (${added.length}):`);
for (const v of added) console.log(`  ${v.make} ${v.model} → ${v.type}`);

if (DRY_RUN) {
  console.log("\nDry run — data/vehicles.json not modified.");
  process.exit(0);
}

const vehicles = [...data.vehicles, ...added].sort(
  (a, b) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model),
);

writeFileSync(
  DATA_FILE,
  `${JSON.stringify(
    {
      source: "seed+vpic",
      generatedAt: new Date().toISOString().slice(0, 10),
      count: vehicles.length,
      vehicles,
    },
    null,
    2,
  )}\n`,
);
console.log(`\nWrote ${vehicles.length} vehicles to ${DATA_FILE}`);
