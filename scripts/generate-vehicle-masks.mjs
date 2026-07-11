/**
 * Generates the per-vehicle body-panel masks used by the wrap visualizer.
 *
 * For each stock photo this runs a config-driven segmentation in a headless
 * Chromium canvas (Playwright):
 *   1. classify pixels by a per-vehicle color rule (chromatic hue band for
 *      painted color bodies, chroma+lightness band for white/gray bodies)
 *   2. clip to hand-traced coarse include polygons and subtract exclude
 *      polygons (windows, lights, grille, plates, wheels)
 *   3. keep only components connected to seed points on known body panels
 *   4. morphological close/open to heal seams and drop specks, then feather
 *
 * Output: public/images/vehicles/<name>-mask.png — white where the painted
 * body is, transparent elsewhere; alpha is the recolor coverage. Preview
 * overlays (photo + green mask + polygon outlines) go to --preview-dir for
 * visual QA. `--grid` renders labeled 100px grids instead, for tracing
 * polygon coordinates.
 *
 * Usage:
 *   node scripts/generate-vehicle-masks.mjs [--grid] [--only car,suv] [--preview-dir DIR]
 */
import { chromium } from "playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VEHICLE_DIR = path.join(ROOT, "public", "images", "vehicles");

/**
 * Color rules:
 *  - { mode:"hue", hue, hueTol, minSat, minL, maxL } — pixel hue within
 *    hueTol degrees of hue AND saturation >= minSat (HSL), L within range.
 *  - { mode:"achromatic", maxChroma, minL, maxL } — chroma (max-min of
 *    normalized RGB) <= maxChroma, L within range.
 * `boost`: [{ poly, maxChroma }] — regions where the chroma tolerance is
 * loosened (e.g. a roof reflecting foliage still counts as gray paint).
 * `forceInclude`: polygons unconditionally added to the mask — for painted
 * areas whose deep-shadow pixels fall outside any color rule (e.g. a rocker
 * panel so shadowed its saturation collapses).
 * `normalize`: [{ poly, gamma }] — bakes a lightness tone-curve (L → L^gamma)
 * into the mask's RGB channels for that region (RGB 255 = leave unchanged).
 * The recolorer multiplies photo lightness by RGB/255, so gamma > 1 deepens
 * blotchy shadow reflections toward uniform dark while keeping real specular
 * highlights proportionally brighter.
 * Polygons are [x,y] pairs in source-image pixels.
 */
const VEHICLES = {
  car: {
    photo: "car.jpg",
    rule: { mode: "hue", hue: 355, hueTol: 30, minSat: 0.18, minL: 0.03, maxL: 0.97 },
    include: [
      [
        [25, 250], [130, 170], [200, 125], [260, 105], [660, 70], [710, 110],
        [760, 150], [810, 190], [860, 225], [880, 238], [905, 248], [915, 268],
        [1120, 370], [1190, 440], [1190, 630], [1050, 700], [500, 710],
        [350, 700], [100, 660], [25, 570],
      ],
    ],
    exclude: [
      // rear taillight (red glass, not paint) — tight box around just the
      // lens; the previous box (18,222)-(82,288) was oversized and clipped
      // real fender paint around it out of the mask, leaving a patch of
      // unwrapped body color next to the light
      [[46, 234], [70, 234], [70, 286], [46, 286]],
      // sliver of storefront window (with a reflected red car in it) sitting
      // between the coarse include boundary and the true roofline: the
      // reflection passes the same red hue rule and bridges via the thin
      // roof-rail highlight into the seed-connected body, so without this
      // it gets swept in and wrapped along with the actual roof-rail strip
      [
        [660, 70], [710, 110], [760, 150], [810, 190], [860, 225], [880, 238],
        [890, 268], [870, 250], [830, 214], [790, 182], [750, 155], [710, 136], [670, 122],
      ],
    ],
    forceInclude: [
      // rocker panel/side skirt between the wheels: shadowed so deeply the
      // red desaturates below the hue rule, leaving rust-looking holes
      [
        [118, 412], [285, 425], [340, 468], [400, 505], [430, 525], [445, 558],
        [445, 595], [420, 628], [340, 615], [250, 585], [185, 558], [155, 530],
        [135, 490], [122, 450],
      ],
      // A-pillar/roof-rail strip from the rear roofline down to the mirror:
      // a glossy sliver whose highlight-to-shadow falloff swings from
      // near-white to near-black in a few pixels, so it rarely lands inside
      // the hue+saturation band even though it's the same body paint
      [
        [670, 122], [710, 136], [750, 155], [790, 182], [830, 214], [870, 250], [890, 268],
        [890, 298], [870, 280], [830, 244], [790, 212], [750, 185], [710, 166], [670, 152],
      ],
      // mirror cap: matches the hue rule on its own but sits on a thin black
      // plastic arm, so it's never 4-connected to any seed and gets dropped
      [
        [855, 248], [880, 244], [898, 252], [906, 264], [906, 282], [900, 293],
        [888, 299], [874, 297], [861, 285], [855, 266],
      ],
    ],
    normalize: [
      // same rocker band: compress blotchy pavement-reflection greys toward
      // deep black so any wrap color shades it as one continuous panel
      {
        poly: [
          [118, 412], [285, 425], [340, 468], [400, 505], [430, 525], [445, 558],
          [445, 595], [420, 628], [340, 615], [250, 585], [185, 558], [155, 530],
          [135, 490], [122, 450],
        ],
        gamma: 1.9,
      },
      // A-pillar strip: same blotchy-highlight problem, compress toward
      // continuous mid-tone so the specular streak doesn't show through
      {
        poly: [
          [670, 122], [710, 136], [750, 155], [790, 182], [830, 214], [870, 250], [890, 268],
          [890, 298], [870, 280], [830, 244], [790, 212], [750, 185], [710, 166], [670, 152],
        ],
        gamma: 1.6,
      },
    ],
    seeds: [
      [850, 400], // hood
      [250, 320], // rear quarter
      [640, 560], // front door lower
    ],
    close: 3,
    open: 1,
    feather: 1.5,
  },
  suv: {
    photo: "suv.jpg",
    rule: { mode: "achromatic", maxChroma: 0.1, minL: 0.06, maxL: 0.97 },
    include: [
      [
        [55, 480], [65, 290], [150, 258], [420, 195], [447, 58], [1120, 75],
        [1130, 340], [1155, 375], [1160, 560], [900, 625], [560, 635],
        [330, 610], [140, 560],
      ],
    ],
    exclude: [
      // hardtop roof edge (black plastic reflecting sky, not paint)
      [[430, 45], [1145, 45], [1145, 88], [430, 88]],
      // windshield + side glass + mirror
      [[380, 85], [1140, 85], [1140, 250], [760, 245], [720, 230], [383, 222]],
      // grille + headlights
      [[135, 270], [465, 270], [465, 405], [135, 405]],
      // front bumper (black plastic) + plate + fogs
      [[70, 380], [530, 380], [530, 485], [70, 485]],
      // wheels
      [[450, 355], [735, 355], [735, 630], [450, 630]],
      [[985, 345], [1175, 345], [1175, 605], [985, 605]],
      // ground shadow between the wheels
      [[730, 498], [990, 498], [990, 640], [730, 640]],
    ],
    seeds: [
      [300, 240], // hood
      [850, 300], // front door
    ],
    close: 3,
    open: 1,
    feather: 1.5,
  },
  truck: {
    photo: "truck.jpg",
    rule: { mode: "achromatic", maxChroma: 0.1, minL: 0.18, maxL: 0.9 },
    include: [
      [
        [55, 215], [460, 190], [562, 64], [872, 88], [900, 200], [1185, 235],
        [1195, 390], [1150, 480], [1000, 540], [700, 560], [620, 600],
        [430, 600], [350, 590], [150, 540], [55, 470],
      ],
    ],
    exclude: [
      // windshield (glass only — roof leading edge above it stays)
      [[475, 195], [568, 75], [660, 72], [660, 205]],
      // side glass (below the drip rail)
      [[662, 88], [900, 104], [900, 195], [662, 192]],
      // mirror
      [[655, 170], [785, 170], [785, 260], [655, 260]],
      // grille
      [[70, 240], [315, 240], [315, 395], [70, 395]],
      // headlight + turn signal
      [[300, 250], [465, 250], [465, 360], [300, 360]],
      // dealer plate
      [[95, 395], [240, 395], [240, 470], [95, 470]],
      // taillight
      [[1115, 240], [1165, 240], [1165, 315], [1115, 315]],
      // wheels
      [[400, 340], [650, 340], [650, 610], [400, 610]],
      [[960, 320], [1140, 320], [1140, 530], [960, 530]],
    ],
    boost: [
      // rear bed corner reflects the red car parked behind
      { poly: [[1000, 200], [1195, 200], [1195, 350], [1000, 350]], maxChroma: 0.28 },
    ],
    seeds: [
      [250, 210], // hood
      [780, 250], // door
      [1050, 280], // bed side
      [700, 70], // roof
    ],
    close: 3,
    open: 1,
    feather: 1.5,
  },
  van: {
    photo: "van.jpg",
    rule: { mode: "achromatic", maxChroma: 0.12, minL: 0.4, maxL: 1.0 },
    include: [
      [
        [60, 200], [90, 148], [150, 112], [250, 84], [400, 70], [550, 74],
        [650, 88], [720, 108], [800, 142], [850, 175], [880, 230], [935, 330], [1000, 395],
        [1135, 460], [1140, 690], [900, 730], [600, 740], [300, 690],
        [100, 680], [60, 500],
      ],
    ],
    exclude: [
      // windshield
      [[760, 225], [890, 240], [1010, 420], [760, 420]],
      // cab side window + mirror
      [[430, 185], [610, 185], [610, 395], [430, 395]],
      [[495, 350], [580, 350], [580, 440], [495, 440]],
      // headlight
      [[695, 445], [875, 445], [875, 545], [695, 545]],
      // license plate
      [[960, 635], [1095, 635], [1095, 695], [960, 695]],
    ],
    seeds: [
      [300, 300], // cargo side
      [820, 320], // cab front quarter
      [400, 120], // roof
    ],
    close: 3,
    open: 1,
    feather: 1.5,
  },
  motorcycle: {
    photo: "motorcycle.jpg",
    rule: { mode: "achromatic", maxChroma: 0.12, minL: 0.24, maxL: 1.0 },
    include: [
      // front fender
      [[245, 605], [300, 550], [390, 540], [458, 585], [462, 652], [430, 682], [290, 672]],
      // fairing + tank
      [
        [345, 430], [360, 320], [420, 295], [560, 330], [620, 370], [680, 420],
        [730, 470], [730, 540], [640, 560], [540, 570], [430, 540], [360, 500],
      ],
      // rear bodywork + saddlebag
      [
        [735, 545], [800, 520], [870, 505], [930, 455], [1030, 455], [1090, 520],
        [1100, 620], [1050, 690], [940, 700], [870, 660], [800, 640], [750, 600],
      ],
    ],
    exclude: [
      // smoked windshield
      [[390, 235], [645, 235], [645, 322], [390, 322]],
    ],
    seeds: [
      [350, 610], // front fender
      [420, 380], // fairing
      [650, 440], // tank console side
      [700, 500], // tank side
      [980, 600], // saddlebag
      [975, 475], // rear fender
    ],
    close: 2,
    open: 1,
    feather: 1.5,
  },
};

function parseArgs(argv) {
  const args = { grid: false, only: null, previewDir: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--grid") args.grid = true;
    else if (argv[i] === "--only") args.only = argv[++i].split(",");
    else if (argv[i] === "--preview-dir") args.previewDir = argv[++i];
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  const previewDir = args.previewDir ?? path.join(ROOT, "scripts", "mask-previews");
  await mkdir(previewDir, { recursive: true });

  const names = Object.keys(VEHICLES).filter((n) => !args.only || args.only.includes(n));
  const browser = await chromium.launch();
  const page = await browser.newPage();

  for (const name of names) {
    const cfg = VEHICLES[name];
    const jpeg = await readFile(path.join(VEHICLE_DIR, cfg.photo));
    const dataUrl = `data:image/jpeg;base64,${jpeg.toString("base64")}`;

    const result = await page.evaluate(runInPage, { dataUrl, cfg, grid: args.grid });

    if (args.grid) {
      await writeFile(path.join(previewDir, `${name}-grid.png`), Buffer.from(result.preview.split(",")[1], "base64"));
      console.log(`grid: ${name}-grid.png (${result.width}x${result.height})`);
    } else {
      await writeFile(path.join(VEHICLE_DIR, `${name}-mask.png`), Buffer.from(result.mask.split(",")[1], "base64"));
      await writeFile(path.join(previewDir, `${name}-preview.png`), Buffer.from(result.preview.split(",")[1], "base64"));
      console.log(`mask: ${name}-mask.png  coverage=${(result.coverage * 100).toFixed(1)}%  preview: ${name}-preview.png`);
    }
  }

  await browser.close();
}

/** Runs inside Chromium. Must be self-contained (no outer-scope references). */
async function runInPage({ dataUrl, cfg, grid }) {
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error("image load failed"));
    img.src = dataUrl;
  });
  const W = img.naturalWidth;
  const H = img.naturalHeight;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);

  if (grid) {
    ctx.strokeStyle = "rgba(0,255,255,0.8)";
    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.font = "bold 16px monospace";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,0,1)";
      ctx.fillText(String(x), x + 2, 16);
      ctx.fillText(String(x), x + 2, H - 6);
    }
    for (let y = 0; y < H; y += 100) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,0,1)";
      ctx.fillText(String(y), 2, y + 16);
      ctx.fillText(String(y), W - 44, y + 16);
    }
    return { width: W, height: H, preview: canvas.toDataURL("image/png") };
  }

  const src = ctx.getImageData(0, 0, W, H).data;
  const N = W * H;

  // --- polygon rasterizer (shared by include/exclude/boost) ---
  const polyMask = (polys) => {
    if (!polys || polys.length === 0) return null;
    const pc = document.createElement("canvas");
    pc.width = W;
    pc.height = H;
    const pctx = pc.getContext("2d", { willReadFrequently: true });
    pctx.fillStyle = "#fff";
    for (const poly of polys) {
      pctx.beginPath();
      pctx.moveTo(poly[0][0], poly[0][1]);
      for (let k = 1; k < poly.length; k++) pctx.lineTo(poly[k][0], poly[k][1]);
      pctx.closePath();
      pctx.fill();
    }
    return pctx.getImageData(0, 0, W, H).data;
  };
  const boosts = (cfg.boost ?? []).map((b) => ({
    alpha: polyMask([b.poly]),
    maxChroma: b.maxChroma,
  }));

  // --- 1. color rule ---
  const candidate = new Uint8Array(N);
  const rule = cfg.rule;
  for (let p = 0; p < N; p++) {
    const i = p * 4;
    const r = src[i] / 255;
    const g = src[i + 1] / 255;
    const b = src[i + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const chroma = max - min;
    if (rule.mode === "achromatic") {
      let maxChroma = rule.maxChroma;
      for (const boost of boosts) {
        if (boost.alpha[i + 3] > 0 && boost.maxChroma > maxChroma) maxChroma = boost.maxChroma;
      }
      if (chroma <= maxChroma && l >= rule.minL && l <= rule.maxL) candidate[p] = 1;
    } else {
      if (l < rule.minL || l > rule.maxL) continue;
      if (chroma === 0) continue;
      const s = l > 0.5 ? chroma / (2 - max - min) : chroma / (max + min);
      if (s < rule.minSat) continue;
      let h;
      if (max === r) h = ((g - b) / chroma + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / chroma + 2) / 6;
      else h = ((r - g) / chroma + 4) / 6;
      let dh = Math.abs(h * 360 - rule.hue) % 360;
      if (dh > 180) dh = 360 - dh;
      if (dh <= rule.hueTol) candidate[p] = 1;
    }
  }

  // --- 2. polygon clip ---
  const inc = polyMask(cfg.include);
  const exc = polyMask(cfg.exclude);
  for (let p = 0; p < N; p++) {
    if (inc && inc[p * 4 + 3] === 0) candidate[p] = 0;
    else if (exc && exc[p * 4 + 3] > 0) candidate[p] = 0;
  }

  // --- 3. seed-connected components (BFS, 4-connectivity) ---
  const kept = new Uint8Array(N);
  const queue = new Int32Array(N);
  for (const [sx, sy] of cfg.seeds) {
    const start = Math.round(sy) * W + Math.round(sx);
    if (!candidate[start] || kept[start]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    kept[start] = 1;
    while (head < tail) {
      const p = queue[head++];
      const x = p % W;
      if (x > 0 && candidate[p - 1] && !kept[p - 1]) { kept[p - 1] = 1; queue[tail++] = p - 1; }
      if (x < W - 1 && candidate[p + 1] && !kept[p + 1]) { kept[p + 1] = 1; queue[tail++] = p + 1; }
      if (p >= W && candidate[p - W] && !kept[p - W]) { kept[p - W] = 1; queue[tail++] = p - W; }
      if (p < N - W && candidate[p + W] && !kept[p + W]) { kept[p + W] = 1; queue[tail++] = p + W; }
    }
  }

  // --- 3b. force-included regions (painted but outside any color rule) ---
  const force = polyMask(cfg.forceInclude);
  if (force) {
    for (let p = 0; p < N; p++) {
      if (force[p * 4 + 3] > 0) kept[p] = 1;
    }
  }

  // --- 4. morphology (separable-ish box dilate/erode) ---
  const dilate = (bm, radius) => {
    if (radius <= 0) return bm;
    const out = new Uint8Array(N);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const p = y * W + x;
        if (!bm[p]) continue;
        for (let dy = -radius; dy <= radius; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= H) continue;
          for (let dx = -radius; dx <= radius; dx++) {
            const xx = x + dx;
            if (xx >= 0 && xx < W) out[yy * W + xx] = 1;
          }
        }
      }
    }
    return out;
  };
  const erode = (bm, radius) => {
    if (radius <= 0) return bm;
    const inv = new Uint8Array(N);
    for (let p = 0; p < N; p++) inv[p] = bm[p] ? 0 : 1;
    // treat out-of-bounds as background: dilate inverse, then invert
    for (let x = 0; x < W; x++) { inv[x] = 1; inv[(H - 1) * W + x] = 1; }
    for (let y = 0; y < H; y++) { inv[y * W] = 1; inv[y * W + W - 1] = 1; }
    const dinv = dilate(inv, radius);
    const out = new Uint8Array(N);
    for (let p = 0; p < N; p++) out[p] = dinv[p] ? 0 : 1;
    return out;
  };
  let bm = kept;
  if (cfg.close > 0) bm = erode(dilate(bm, cfg.close), cfg.close);
  if (cfg.open > 0) bm = dilate(erode(bm, cfg.open), cfg.open);
  // re-clip after close so dilation never leaks past traced boundaries
  for (let p = 0; p < N; p++) {
    if (inc && inc[p * 4 + 3] === 0) bm[p] = 0;
    else if (exc && exc[p * 4 + 3] > 0) bm[p] = 0;
  }

  // --- 5. feather via canvas blur ---
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = W;
  maskCanvas.height = H;
  const mctx = maskCanvas.getContext("2d", { willReadFrequently: true });
  const maskData = mctx.createImageData(W, H);
  let coverageCount = 0;
  for (let p = 0; p < N; p++) {
    if (bm[p]) {
      maskData.data[p * 4] = 255;
      maskData.data[p * 4 + 1] = 255;
      maskData.data[p * 4 + 2] = 255;
      maskData.data[p * 4 + 3] = 255;
      coverageCount++;
    }
  }
  // Bake per-region lightness tone-curves into the RGB channels (255 = no-op).
  for (const region of cfg.normalize ?? []) {
    const area = polyMask([region.poly]);
    for (let p = 0; p < N; p++) {
      if (!bm[p] || area[p * 4 + 3] === 0) continue;
      const i = p * 4;
      const max = Math.max(src[i], src[i + 1], src[i + 2]);
      const min = Math.min(src[i], src[i + 1], src[i + 2]);
      const l = (max + min) / 510;
      const scale = Math.round(Math.pow(l, region.gamma - 1) * 255);
      maskData.data[i] = scale;
      maskData.data[i + 1] = scale;
      maskData.data[i + 2] = scale;
    }
  }
  mctx.putImageData(maskData, 0, 0);
  if (cfg.feather > 0) {
    const fc = document.createElement("canvas");
    fc.width = W;
    fc.height = H;
    const fctx = fc.getContext("2d");
    fctx.filter = `blur(${cfg.feather}px)`;
    fctx.drawImage(maskCanvas, 0, 0);
    mctx.clearRect(0, 0, W, H);
    mctx.drawImage(fc, 0, 0);
  }

  // --- preview: photo + green mask + polygon outlines ---
  const pv = document.createElement("canvas");
  pv.width = W;
  pv.height = H;
  const pvctx = pv.getContext("2d");
  pvctx.drawImage(img, 0, 0);
  pvctx.globalAlpha = 0.55;
  const tint = document.createElement("canvas");
  tint.width = W;
  tint.height = H;
  const tctx = tint.getContext("2d");
  tctx.drawImage(maskCanvas, 0, 0);
  tctx.globalCompositeOperation = "source-in";
  tctx.fillStyle = "#00ff44";
  tctx.fillRect(0, 0, W, H);
  pvctx.drawImage(tint, 0, 0);
  pvctx.globalAlpha = 1;
  const drawPolys = (polys, color) => {
    if (!polys) return;
    pvctx.strokeStyle = color;
    pvctx.lineWidth = 2;
    for (const poly of polys) {
      pvctx.beginPath();
      pvctx.moveTo(poly[0][0], poly[0][1]);
      for (let k = 1; k < poly.length; k++) pvctx.lineTo(poly[k][0], poly[k][1]);
      pvctx.closePath();
      pvctx.stroke();
    }
  };
  drawPolys(cfg.include, "#00aaff");
  drawPolys(cfg.exclude, "#ff2222");
  pvctx.fillStyle = "#ff00ff";
  for (const [sx, sy] of cfg.seeds) pvctx.fillRect(sx - 3, sy - 3, 7, 7);

  return {
    width: W,
    height: H,
    coverage: coverageCount / N,
    mask: maskCanvas.toDataURL("image/png"),
    preview: pv.toDataURL("image/png"),
  };
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
