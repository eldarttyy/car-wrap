const VIEW_WIDTH = 200;
const VIEW_HEIGHT = 96;
const GROUND_Y = 78;
const ARCH_PAD = 2;

interface SilhouetteConfig {
  noseX: number;
  tailX: number;
  /** Fractions of [noseX, tailX] where the roofline profile changes. */
  hoodFrac: number;
  roofStartFrac: number;
  roofEndFrac: number;
  tailGlassFrac: number;
  /** Canvas y-coordinates along that profile (smaller = taller). */
  frontY: number;
  hoodY: number;
  roofY: number;
  deckY: number;
  tailY: number;
  wheelFrontFrac: number;
  wheelRearFrac: number;
  wheelR: number;
  /** Corner-rounding radius where the bumpers meet the ground; small = flat-faced (Wrangler, van), large = bubble-nosed (Smart, Miata). */
  bumperR?: number;
  /** Corner-rounding radius at the hood/cowl, windshield-header, roof-end and deck kinks; small = crisp/boxy (Wrangler, F-150), large = soft/organic (Smart, Miata). Keeping each as a distinct rounded corner (not one blended sweep) is what preserves the body-style silhouette. */
  kinkR?: number;
  /** Extra padding added to the wheel-arch cutout radius, for a flared-fender look on trucks/SUVs. */
  archPad?: number;
  /** Off-Roader only: spare tire mounted on the tailgate. */
  spareTire?: boolean;
  /** Wagon/Estate only: roof rail accents. */
  roofRails?: boolean;
  /** Off-Roader only: round exposed headlamps at the nose (Wrangler cue). */
  roundHeadlamp?: boolean;
  /** Muscle only: hood scoop bulge (Challenger/Mustang GT cue). */
  hoodScoop?: boolean;
  /** Limousine only: repeated window-bay ticks along the stretched greenhouse. */
  windowTicks?: number;
  /** Skip the side-mirror bump (Open Wheel has none; everything else reads more like a real car with one). */
  noMirror?: boolean;
}

/** Appends a line-then-rounded-corner to `d` for the vertex at points[i], given straight neighbors. */
function roundedVertex(d: string, prev: [number, number], p: [number, number], next: [number, number], r: number): string {
  const inLen = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
  const outLen = Math.hypot(next[0] - p[0], next[1] - p[1]);
  const rr = Math.max(0, Math.min(r, inLen * 0.45, outLen * 0.45));
  if (rr < 0.5) return `${d} L${p[0]} ${p[1]}`;
  const ax = p[0] - ((p[0] - prev[0]) / inLen) * rr;
  const ay = p[1] - ((p[1] - prev[1]) / inLen) * rr;
  const bx = p[0] + ((next[0] - p[0]) / outLen) * rr;
  const by = p[1] + ((next[1] - p[1]) / outLen) * rr;
  return `${d} L${ax} ${ay} Q${p[0]} ${p[1]} ${bx} ${by}`;
}

/** One shared silhouette generator, tuned per body style via the config table below. */
export function buildSilhouette(cfg: SilhouetteConfig) {
  const span = cfg.tailX - cfg.noseX;
  const x = (frac: number) => cfg.noseX + span * frac;
  const hoodX = x(cfg.hoodFrac);
  const roofStartX = x(cfg.roofStartFrac);
  const roofEndX = x(cfg.roofEndFrac);
  const tailGlassX = x(cfg.tailGlassFrac);
  const wheelFrontX = x(cfg.wheelFrontFrac);
  const wheelRearX = x(cfg.wheelRearFrac);
  const archR = cfg.wheelR + (cfg.archPad ?? ARCH_PAD);
  const bumperR = Math.min(cfg.bumperR ?? 6, span * 0.08);
  const kinkR = cfg.kinkR ?? 4;

  const front: [number, number] = [cfg.noseX, cfg.frontY];
  const hood: [number, number] = [hoodX, cfg.hoodY];
  const roofStart: [number, number] = [roofStartX, cfg.roofY];
  const roofEnd: [number, number] = [roofEndX, cfg.roofY];
  const deck: [number, number] = [tailGlassX, cfg.deckY];
  const tail: [number, number] = [cfg.tailX, cfg.tailY];

  let upperPath = `M${cfg.noseX + bumperR} ${GROUND_Y}`;
  upperPath += ` Q${cfg.noseX} ${GROUND_Y} ${front[0]} ${front[1]}`;
  upperPath = roundedVertex(upperPath, front, hood, roofStart, kinkR);
  upperPath = roundedVertex(upperPath, hood, roofStart, roofEnd, kinkR);
  upperPath = roundedVertex(upperPath, roofStart, roofEnd, deck, kinkR);
  upperPath = roundedVertex(upperPath, roofEnd, deck, tail, kinkR);
  upperPath += ` L${tail[0]} ${tail[1]}`;

  let bodyPath = [
    upperPath,
    `Q${cfg.tailX} ${GROUND_Y} ${cfg.tailX - bumperR} ${GROUND_Y}`,
    `L${wheelRearX + archR} ${GROUND_Y}`,
    `A${archR} ${archR} 0 0 1 ${wheelRearX - archR} ${GROUND_Y}`,
    `L${wheelFrontX + archR} ${GROUND_Y}`,
    `A${archR} ${archR} 0 0 1 ${wheelFrontX - archR} ${GROUND_Y}`,
    `L${cfg.noseX + bumperR} ${GROUND_Y}`,
    "Z",
  ].join(" ");

  // Window-bay ticks (Limousine): punched out as evenodd sub-rects so the stretched
  // greenhouse reads as a row of repeated windows instead of one long blank glass area.
  if (cfg.windowTicks && cfg.windowTicks > 0) {
    const tickW = 3;
    const tickTop = cfg.roofY + 3;
    const tickBottom = Math.min(cfg.deckY, cfg.tailY) - 2;
    for (let i = 1; i <= cfg.windowTicks; i++) {
      const t = i / (cfg.windowTicks + 1);
      const tx = hoodX + (roofEndX - hoodX) * t;
      bodyPath += ` M${tx - tickW / 2} ${tickTop} L${tx + tickW / 2} ${tickTop} L${tx + tickW / 2} ${tickBottom} L${tx - tickW / 2} ${tickBottom} Z`;
    }
  }

  // Round exposed headlamp (Off-Roader/Wrangler cue): also punched out via evenodd, since a
  // same-color circle fully inside the solid nose would otherwise be invisible.
  if (cfg.roundHeadlamp) {
    const lampCx = cfg.noseX + 6;
    const lampCy = cfg.frontY - 4;
    const lampR = 2.6;
    bodyPath += ` M${lampCx - lampR} ${lampCy} A${lampR} ${lampR} 0 1 0 ${lampCx + lampR} ${lampCy} A${lampR} ${lampR} 0 1 0 ${lampCx - lampR} ${lampCy} Z`;
  }

  // Side mirror: a small forward-pointing wedge at the base of the windshield (top of the front door),
  // the single strongest "this is a car, not a rounded blob" cue at icon scale.
  const mirrorAttachX = hoodX + (roofStartX - hoodX) * 0.72;
  const mirrorAttachY = cfg.hoodY + (cfg.roofY - cfg.hoodY) * 0.72;
  const mirrorPath = cfg.noMirror
    ? null
    : `M${mirrorAttachX} ${mirrorAttachY - 1.5} L${mirrorAttachX - 7} ${mirrorAttachY + 2} L${mirrorAttachX - 1} ${mirrorAttachY + 4.5} Z`;

  return {
    bodyPath,
    mirrorPath,
    wheelFrontX,
    wheelRearX,
    wheelR: cfg.wheelR,
    hoodX,
    roofStartX,
    roofEndX,
    tailGlassX,
  };
}

/**
 * Open Wheel needs a structurally different shape, not just different knob values: a slim
 * aero tub that floats above the wheels (nose tip and tail tip only), with the wheels fully
 * exposed rather than tucked into arches. Reusing the shared ground-anchored body silhouette
 * (as every other type does) can't produce that — it always fills solidly down to the ground
 * between the wheels, which reads as a regular low car rather than an IndyCar/F1 chassis.
 */
export function buildOpenWheelSilhouette(cfg: { wheelFrontFrac: number; wheelRearFrac: number; wheelR: number }) {
  const noseX = 18;
  const tailX = 182;
  const wheelFrontX = 44;
  const wheelRearX = 156;
  const wheelR = cfg.wheelR;

  const bodyPath = [
    `M${noseX} 66`,
    `Q30 48 52 45`,
    `Q76 38 100 37`,
    `Q124 38 148 45`,
    `Q170 48 ${tailX} 66`,
    `Q150 58 126 55`,
    `Q100 52 74 55`,
    `Q50 58 ${noseX} 66`,
    "Z",
  ].join(" ");

  return { bodyPath, wheelFrontX, wheelRearX, wheelR };
}

export const CAR_TYPE_ICON_CONFIG: Record<string, SilhouetteConfig> = {
  Micro: {
    noseX: 54, tailX: 146, hoodFrac: 0.18, roofStartFrac: 0.28, roofEndFrac: 0.75, tailGlassFrac: 0.85,
    frontY: 58, hoodY: 34, roofY: 20, deckY: 22, tailY: 52,
    wheelFrontFrac: 0.14, wheelRearFrac: 0.86, wheelR: 12,
    bumperR: 11, kinkR: 9,
  },
  Hatchback: {
    noseX: 16, tailX: 184, hoodFrac: 0.2, roofStartFrac: 0.32, roofEndFrac: 0.68, tailGlassFrac: 0.82,
    frontY: 60, hoodY: 36, roofY: 22, deckY: 30, tailY: 58,
    wheelFrontFrac: 0.22, wheelRearFrac: 0.8, wheelR: 13,
    bumperR: 6, kinkR: 6,
  },
  Crossover: {
    noseX: 20, tailX: 180, hoodFrac: 0.2, roofStartFrac: 0.3, roofEndFrac: 0.72, tailGlassFrac: 0.84,
    frontY: 56, hoodY: 30, roofY: 14, deckY: 16, tailY: 54,
    wheelFrontFrac: 0.22, wheelRearFrac: 0.8, wheelR: 14,
    bumperR: 6, kinkR: 6, archPad: 3,
  },
  Sedan: {
    noseX: 16, tailX: 184, hoodFrac: 0.22, roofStartFrac: 0.34, roofEndFrac: 0.62, tailGlassFrac: 0.78,
    frontY: 62, hoodY: 40, roofY: 24, deckY: 46, tailY: 58,
    wheelFrontFrac: 0.24, wheelRearFrac: 0.78, wheelR: 13,
    bumperR: 5, kinkR: 6,
  },
  Coupe: {
    noseX: 16, tailX: 184, hoodFrac: 0.32, roofStartFrac: 0.44, roofEndFrac: 0.6, tailGlassFrac: 0.9,
    frontY: 60, hoodY: 38, roofY: 28, deckY: 46, tailY: 62,
    wheelFrontFrac: 0.28, wheelRearFrac: 0.84, wheelR: 13,
    bumperR: 5, kinkR: 5,
  },
  "Coupe SUV": {
    noseX: 18, tailX: 182, hoodFrac: 0.22, roofStartFrac: 0.32, roofEndFrac: 0.56, tailGlassFrac: 0.86,
    frontY: 56, hoodY: 30, roofY: 16, deckY: 36, tailY: 56,
    wheelFrontFrac: 0.24, wheelRearFrac: 0.8, wheelR: 14,
    bumperR: 5, kinkR: 5, archPad: 3,
  },
  SUV: {
    noseX: 18, tailX: 182, hoodFrac: 0.2, roofStartFrac: 0.28, roofEndFrac: 0.74, tailGlassFrac: 0.92,
    frontY: 52, hoodY: 24, roofY: 10, deckY: 12, tailY: 16,
    wheelFrontFrac: 0.22, wheelRearFrac: 0.8, wheelR: 15,
    bumperR: 3, kinkR: 2, archPad: 5,
  },
  "Off-Roader": {
    noseX: 20, tailX: 178, hoodFrac: 0.12, roofStartFrac: 0.2, roofEndFrac: 0.78, tailGlassFrac: 0.9,
    frontY: 46, hoodY: 20, roofY: 8, deckY: 8, tailY: 14,
    wheelFrontFrac: 0.22, wheelRearFrac: 0.78, wheelR: 16,
    bumperR: 2, kinkR: 2, archPad: 6, spareTire: true, roundHeadlamp: true,
  },
  "Pick-Up": {
    noseX: 16, tailX: 190, hoodFrac: 0.2, roofStartFrac: 0.28, roofEndFrac: 0.42, tailGlassFrac: 0.46,
    frontY: 56, hoodY: 26, roofY: 10, deckY: 50, tailY: 50,
    wheelFrontFrac: 0.22, wheelRearFrac: 0.82, wheelR: 14,
    bumperR: 4, kinkR: 2, archPad: 5,
  },
  MPV: {
    noseX: 18, tailX: 182, hoodFrac: 0.08, roofStartFrac: 0.14, roofEndFrac: 0.82, tailGlassFrac: 0.94,
    frontY: 52, hoodY: 22, roofY: 12, deckY: 14, tailY: 18,
    wheelFrontFrac: 0.2, wheelRearFrac: 0.82, wheelR: 14,
    bumperR: 7, kinkR: 6,
  },
  "Wagon/Estate": {
    noseX: 16, tailX: 184, hoodFrac: 0.22, roofStartFrac: 0.34, roofEndFrac: 0.76, tailGlassFrac: 0.9,
    frontY: 58, hoodY: 36, roofY: 18, deckY: 20, tailY: 24,
    wheelFrontFrac: 0.24, wheelRearFrac: 0.8, wheelR: 13,
    bumperR: 5, kinkR: 4, archPad: 3, roofRails: true,
  },
  Van: {
    noseX: 18, tailX: 188, hoodFrac: 0.06, roofStartFrac: 0.1, roofEndFrac: 0.86, tailGlassFrac: 0.96,
    frontY: 44, hoodY: 16, roofY: 6, deckY: 6, tailY: 12,
    wheelFrontFrac: 0.2, wheelRearFrac: 0.82, wheelR: 14,
    bumperR: 3, kinkR: 2, archPad: 4,
  },
  Sport: {
    noseX: 22, tailX: 178, hoodFrac: 0.3, roofStartFrac: 0.42, roofEndFrac: 0.58, tailGlassFrac: 0.78,
    frontY: 64, hoodY: 46, roofY: 32, deckY: 44, tailY: 60,
    wheelFrontFrac: 0.26, wheelRearFrac: 0.78, wheelR: 13,
    bumperR: 4, kinkR: 4,
  },
  Cabriolet: {
    noseX: 32, tailX: 168, hoodFrac: 0.26, roofStartFrac: 0.4, roofEndFrac: 0.6, tailGlassFrac: 0.78,
    frontY: 62, hoodY: 48, roofY: 42, deckY: 46, tailY: 60,
    wheelFrontFrac: 0.26, wheelRearFrac: 0.78, wheelR: 12,
    bumperR: 8, kinkR: 7,
  },
  Roadster: {
    noseX: 30, tailX: 170, hoodFrac: 0.3, roofStartFrac: 0.42, roofEndFrac: 0.56, tailGlassFrac: 0.74,
    frontY: 62, hoodY: 48, roofY: 44, deckY: 48, tailY: 60,
    wheelFrontFrac: 0.28, wheelRearFrac: 0.76, wheelR: 12,
    bumperR: 6, kinkR: 5,
  },
  "Shooting Brake": {
    noseX: 18, tailX: 182, hoodFrac: 0.3, roofStartFrac: 0.42, roofEndFrac: 0.8, tailGlassFrac: 0.9,
    frontY: 60, hoodY: 38, roofY: 26, deckY: 28, tailY: 32,
    wheelFrontFrac: 0.26, wheelRearFrac: 0.82, wheelR: 13,
    bumperR: 5, kinkR: 5,
  },
  Hyper: {
    noseX: 14, tailX: 186, hoodFrac: 0.36, roofStartFrac: 0.46, roofEndFrac: 0.56, tailGlassFrac: 0.68,
    frontY: 66, hoodY: 56, roofY: 46, deckY: 56, tailY: 66,
    wheelFrontFrac: 0.3, wheelRearFrac: 0.74, wheelR: 12,
    bumperR: 3, kinkR: 2,
  },
  Muscle: {
    noseX: 16, tailX: 184, hoodFrac: 0.36, roofStartFrac: 0.5, roofEndFrac: 0.66, tailGlassFrac: 0.8,
    frontY: 60, hoodY: 42, roofY: 28, deckY: 40, tailY: 56,
    wheelFrontFrac: 0.28, wheelRearFrac: 0.8, wheelR: 13,
    bumperR: 3, kinkR: 2, hoodScoop: true,
  },
  Limousine: {
    noseX: 10, tailX: 190, hoodFrac: 0.14, roofStartFrac: 0.2, roofEndFrac: 0.82, tailGlassFrac: 0.9,
    frontY: 62, hoodY: 42, roofY: 30, deckY: 42, tailY: 60,
    wheelFrontFrac: 0.18, wheelRearFrac: 0.86, wheelR: 12,
    bumperR: 4, kinkR: 3, windowTicks: 5,
  },
  "Open Wheel": {
    noseX: 18, tailX: 182, hoodFrac: 0.3, roofStartFrac: 0.42, roofEndFrac: 0.58, tailGlassFrac: 0.7,
    frontY: 68, hoodY: 62, roofY: 58, deckY: 62, tailY: 68,
    wheelFrontFrac: 0.28, wheelRearFrac: 0.74, wheelR: 19,
    bumperR: 1, kinkR: 2, noMirror: true,
  },
};

export function CarTypeIcon({ carType, className }: { carType: string; className?: string }) {
  const cfg = CAR_TYPE_ICON_CONFIG[carType];
  if (!cfg) return null;

  if (carType === "Open Wheel") {
    const { bodyPath, wheelFrontX, wheelRearX, wheelR } = buildOpenWheelSilhouette(cfg);
    return (
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className={className}
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x={cfg.noseX - 6} y={GROUND_Y - wheelR - 8} width={16} height={3.5} rx={1} />
        <rect x={cfg.tailX - 8} y={GROUND_Y - wheelR - 13} width={18} height={3.5} rx={1} />
        <path d={bodyPath} />
        <circle cx={wheelFrontX} cy={GROUND_Y} r={wheelR} />
        <circle cx={wheelRearX} cy={GROUND_Y} r={wheelR} />
      </svg>
    );
  }

  const { bodyPath, mirrorPath, wheelFrontX, wheelRearX, wheelR, hoodX } = buildSilhouette(cfg);

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      {cfg.roofRails && (
        <rect
          x={cfg.noseX + (cfg.tailX - cfg.noseX) * cfg.roofStartFrac + 6}
          y={cfg.roofY - 3}
          width={(cfg.tailX - cfg.noseX) * (cfg.roofEndFrac - cfg.roofStartFrac) - 12}
          height={2.5}
          rx={1.25}
        />
      )}
      {cfg.hoodScoop && (
        <rect x={hoodX - 7} y={cfg.hoodY - 4} width={14} height={5} rx={1.5} />
      )}
      <path d={bodyPath} fillRule="evenodd" />
      {mirrorPath && <path d={mirrorPath} />}
      {cfg.spareTire && (
        <circle cx={cfg.tailX + wheelR * 0.45} cy={GROUND_Y - wheelR - 1} r={wheelR * 0.55} />
      )}
      <circle cx={wheelFrontX} cy={GROUND_Y} r={wheelR} />
      <circle cx={wheelRearX} cy={GROUND_Y} r={wheelR} />
    </svg>
  );
}
