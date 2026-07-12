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
    rule: { mode: "achromatic", maxChroma: 0.1, minL: 0.05, maxL: 0.97 },
    include: [
      // body silhouette: hood, painted windshield frame + header, beltline,
      // rear quarter (stops at x~1128 — the silver car parked behind is also
      // achromatic and used to get swept in), skirts above the running board
      [
        [40, 290], [130, 255], [420, 195], [383, 230], [425, 90], [445, 62],
        [1150, 62], [1150, 250], [1128, 250], [1128, 600], [900, 615],
        [560, 620], [330, 600], [140, 550], [40, 480],
      ],
    ],
    exclude: [
      // hardtop roof edge above the painted windshield header (black,
      // reflecting sky — reads as trim like the reference car's glass roof)
      [[425, 40], [1150, 40], [1150, 66], [425, 66]],
      // windshield glass + wipers/cowl vent only — the painted frame around
      // it (A-pillar + header) now recolors like the rest of the body
      [[430, 85], [748, 80], [748, 195], [700, 212], [560, 215], [420, 205]],
      // hardtop band from the A-pillar back: door glass, pillars, quarter
      // window — all glass or black top, never paint
      [[760, 62], [1150, 62], [1150, 255], [1030, 240], [762, 250]],
      // grille + headlights
      [[135, 265], [428, 265], [428, 402], [140, 402]],
      // front bumper (black plastic) + plate + fogs
      [[40, 370], [485, 370], [485, 530], [40, 530]],
      // front fender flare (satin black trim) + wheel/tire — the flare wraps
      // forward around the fender face (the marker lights sit in it), so the
      // arc starts at its front edge; the painted fender above stays masked
      [
        [450, 292], [520, 290], [560, 296], [610, 305], [655, 330],
        [690, 362], [706, 410], [712, 590], [490, 590], [478, 470],
        [460, 395], [450, 340],
      ],
      // rear fender flare + wheel/tire
      [
        [1002, 342], [1080, 333], [1130, 345], [1160, 362], [1160, 600],
        [1010, 600], [993, 470], [995, 395],
      ],
      // running board (black step) + ground shadow beneath the doors
      [[693, 458], [1005, 468], [1005, 625], [693, 615]],
      // Jeep taillight (visible sliver at the rear edge)
      [[1128, 250], [1160, 250], [1160, 340], [1128, 340]],
    ],
    seeds: [
      [300, 240], // hood
      [850, 300], // front door
      [950, 300], // rear door
      [1080, 300], // rear quarter below the window
      [600, 74], // painted windshield header
      [412, 150], // A-pillar
      [480, 310], // fender top between hood edge and flare
    ],
    close: 3,
    open: 1,
    feather: 1.5,
  },
  truck: {
    photo: "truck.jpg",
    // Loose rule (was maxChroma 0.1, minL 0.18): the hood/fender/cab reflect
    // the green tree canopy and the red car behind, so paint pixels here get
    // chromatic and near-black. Everything actually chromatic-and-not-paint
    // (lights, badges, glass) is already polygon-excluded, so the polygons +
    // seeds carry the precision, mirroring the reference car config.
    rule: { mode: "achromatic", maxChroma: 0.32, minL: 0.04, maxL: 0.97 },
    include: [
      // silhouette incl. painted roof, A-pillar, body-color Sport bumper and
      // tailgate; stops short of the red car parked behind
      [
        [58, 385], [70, 378], [75, 232], [300, 202], [492, 198], [570, 62],
        [905, 80], [912, 90], [968, 205], [975, 208], [1145, 225],
        [1188, 232], [1192, 395], [1150, 470], [1000, 540], [700, 585],
        [430, 605], [300, 585], [100, 515], [60, 470],
      ],
    ],
    exclude: [
      // windshield glass only — painted header above and A-pillar right of
      // the glass keep recoloring
      [[500, 198], [578, 88], [700, 84], [648, 198], [560, 200]],
      // side glass band below the drip rail (door windows + B-pillar trim)
      [[712, 88], [905, 104], [900, 198], [712, 198]],
      // mirror (black cap)
      [[655, 170], [778, 170], [778, 242], [655, 242]],
      // grille + Ford oval
      [[70, 236], [318, 236], [318, 384], [70, 384]],
      // headlight + turn signal
      [[302, 244], [466, 244], [466, 360], [302, 360]],
      // dealer plate + black center pad on the (painted) bumper
      [[113, 404], [292, 404], [292, 468], [113, 468]],
      // fog light + slatted bezel
      [[310, 398], [418, 398], [418, 448], [310, 448]],
      // black lower valance under the painted bumper bar
      [[55, 460], [465, 472], [465, 528], [55, 528]],
      // running board + ground shadow beneath the cab
      [[640, 444], [1008, 458], [1008, 545], [640, 538]],
      // front tire/opening, traced as an arc so the painted arch lip stays
      [
        [462, 380], [520, 358], [590, 360], [638, 395], [652, 450],
        [648, 520], [610, 565], [520, 578], [458, 545], [440, 472], [443, 415],
      ],
      // rear tire/opening
      [
        [1005, 360], [1060, 346], [1110, 355], [1132, 385], [1138, 450],
        [1120, 500], [1060, 522], [1008, 505], [988, 448], [992, 398],
      ],
      // taillight
      [[1118, 238], [1170, 238], [1170, 320], [1118, 320]],
      // red parked car showing below the bed line, behind the rear tire
      [[1128, 382], [1200, 382], [1200, 480], [1128, 480]],
    ],
    seeds: [
      [250, 215], // hood
      [760, 300], // front door
      [1050, 290], // bed side
      [740, 72], // roof
      [680, 140], // A-pillar
      [920, 150], // C-pillar / cab rear
      [280, 393], // painted bumper bar
      [470, 320], // front fender
      [1170, 300], // tailgate edge
    ],
    close: 3,
    open: 1,
    feather: 1.5,
  },
  van: {
    photo: "van.jpg",
    // minL 0.28 (was 0.4): the painted sill below the plastic cladding and
    // the shaded rear corner are white paint in shadow; the old floor dropped
    // them. Door-gap grooves that still fail get healed by close(3).
    rule: { mode: "achromatic", maxChroma: 0.15, minL: 0.28, maxL: 1.0 },
    include: [
      // tight silhouette (the building wall behind is also white and
      // achromatic, so the boundary must hug the van): roofline, front cap,
      // windshield right edge, hood corner, bumper, sill bottom, rear corner
      [
        [57, 195], [90, 148], [150, 112], [250, 82], [400, 68], [560, 72],
        [660, 78], [725, 90], [775, 112], [825, 146], [862, 185], [888, 232],
        [980, 352], [1040, 390], [1100, 428], [1130, 452], [1140, 472], [1140, 700],
        [900, 720], [705, 745], [650, 700], [530, 690], [360, 675],
        [190, 655], [100, 600], [60, 530],
      ],
    ],
    exclude: [
      // cab door glass (the painted A-pillar right of it stays)
      [[428, 190], [542, 186], [618, 380], [600, 390], [432, 355]],
      // windshield glass + wiper blades resting on its base — both painted
      // A-pillars flanking the glass stay; there is no black cowl strip
      [[565, 196], [860, 206], [978, 348], [980, 360], [642, 362]],
      // headlight lens only — the painted eyebrow strip above it recolors
      [[702, 455], [805, 455], [860, 464], [874, 480], [876, 526], [700, 528]],
      // grille + front bumper (all dark plastic on this trim, incl. plate);
      // top edge follows the paint line sweeping down to the front corner
      [
        [622, 590], [770, 568], [860, 552], [886, 545], [884, 462],
        [1135, 478], [1140, 705], [755, 708], [700, 655], [622, 640],
      ],
      // dark plastic side cladding band (the painted sill below it stays)
      [
        [92, 500], [245, 517], [390, 540], [555, 567], [655, 592], [745, 612],
        [745, 665], [655, 645], [555, 625], [390, 594], [245, 570], [92, 552],
      ],
      // front wheel/tire
      [
        [556, 572], [625, 560], [680, 585], [706, 632], [708, 718],
        [678, 748], [598, 754], [552, 718], [538, 660], [542, 610],
      ],
      // rear wheel/tire
      [
        [88, 505], [152, 505], [188, 542], [192, 652], [150, 670], [98, 662],
        [80, 600], [80, 540],
      ],
    ],
    boost: [
      // hood strip right of the headlight reflects the brown car parked
      // alongside — warm-tinted but still white paint
      { poly: [[860, 415], [1120, 435], [1120, 478], [884, 462]], maxChroma: 0.4 },
    ],
    forceInclude: [
      // front section of the painted sill, shadowed below the rule's floor
      [[498, 596], [548, 612], [548, 688], [500, 678]],
      // door skin sliver under the glass, left of the mirror — shaded and
      // tinted by the glass reflection above it
      [[430, 358], [498, 362], [498, 406], [432, 404]],
    ],
    seeds: [
      [300, 300], // cargo side
      [400, 110], // roof
      [720, 150], // front roof cap (a seam groove cuts it off from the roof)
      [622, 335], // left A-pillar
      [970, 340], // right A-pillar
      [850, 430], // hood
      [700, 400], // hood, left of the vents
      [460, 415], // door skin under the glass (beltline molding cuts it off)
      [598, 420], // door skin rear, right of the mirror
      [470, 480], // front door skin below the mirror
      [660, 540], // fender/door front corner above the bumper paint line
      [68, 380], // shaded rear corner
      [250, 615], // painted sill below the cladding (rear)
      [480, 640], // painted sill (mid)
    ],
    close: 3,
    open: 1,
    feather: 1.5,
  },
  motorcycle: {
    photo: "motorcycle.jpg",
    // The sunlit pavement is achromatic like the white bodywork, so the
    // include polygons must hug each panel's silhouette — any slack here
    // recolors the parking lot.
    rule: { mode: "achromatic", maxChroma: 0.16, minL: 0.24, maxL: 1.0 },
    include: [
      // front fender
      [
        [250, 600], [282, 585], [330, 552], [392, 538], [440, 560],
        [458, 598], [476, 640], [480, 698], [350, 690], [292, 676],
        [255, 660],
      ],
      // batwing fairing + tank/console (stops at the seat nose)
      [
        [347, 430], [349, 330], [368, 296], [425, 285], [478, 292],
        [530, 310], [558, 332], [620, 372], [680, 420], [728, 472],
        [724, 540], [640, 558], [540, 568], [430, 542], [368, 505],
      ],
      // rear fender skirt + saddlebag + fender top behind the seat — the
      // top edge rides the fender/bag silhouette so no pavement is swept in
      [
        [738, 548], [780, 528], [830, 515], [868, 508], [920, 500],
        [960, 488], [1000, 476], [1050, 480], [1088, 502], [1096, 540],
        [1108, 590], [1120, 650], [1126, 680], [1115, 695], [1050, 708],
        [960, 706], [900, 692], [880, 692], [840, 685], [790, 665],
        [755, 635], [742, 590],
      ],
    ],
    exclude: [
      // smoked windshield (the white fairing lip below it stays)
      [[383, 232], [648, 236], [648, 332], [500, 312], [388, 298]],
      // headlight bezel (round — a box here clips the white fairing cheek)
      [
        [378, 435], [420, 428], [448, 445], [455, 480], [445, 505],
        [415, 515], [385, 508], [370, 480], [370, 455],
      ],
      // fairing vent slot
      [[435, 330], [535, 330], [535, 368], [435, 368]],
    ],
    forceInclude: [
      // strip around the fairing vent, boxed in by two parallel seam
      // grooves — paint, but never 4-connected to any seed (the vent
      // exclude re-clips the slot itself after morphology)
      [[390, 326], [588, 338], [584, 372], [390, 370]],
    ],
    boost: [
      // saddlebag's shadowed rear corner picks up a warm pavement-bounce
      // tint; still white paint
      { poly: [[1010, 590], [1126, 590], [1126, 700], [1000, 708]], maxChroma: 0.5 },
      // fairing brow/cheek around the headlight: warm dirt-film tint
      { poly: [[345, 300], [460, 300], [460, 530], [345, 530]], maxChroma: 0.5 },
      // front fender dome: same warm tint on its sunward face
      { poly: [[248, 535], [482, 535], [482, 700], [248, 700]], maxChroma: 0.5 },
    ],
    seeds: [
      [350, 610], // front fender
      [390, 380], // fairing left cheek
      [415, 320], // fairing top cap, left of the vent (seam-isolated strip)
      [560, 330], // fairing top cap, right of the vent
      [480, 480], // fairing lower
      [640, 480], // tank console
      [700, 500], // tank side
      [770, 580], // rear fender skirt
      [900, 630], // lower fender panel (the black guard rail cuts it off)
      [960, 600], // saddlebag
      [1000, 500], // rear fender top behind the seat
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
