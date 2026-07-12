import {
  CAR_TYPE_ICON_CONFIG,
  buildSilhouette,
  buildOpenWheelSilhouette,
} from "@/components/icons/car-type-icon";
import { cn } from "@/lib/utils";

const VIEW_WIDTH = 200;
const VIEW_HEIGHT = 96;
const GROUND_Y = 78;

/** Tires stay dark so the body wrap color reads, regardless of the chosen hex. */
const TIRE_FILL = "#141414";

/**
 * Per-finish sheen: opacity of the white top-light gradient painted over the
 * body. Gloss/chrome throw a strong highlight; matte stays flat. This is the
 * only place finish changes the rendered preview (the swatch label is the
 * other), so the four finishes stay visually distinct on the silhouette.
 */
const FINISH_SHEEN: Record<string, number> = {
  gloss: 0.45,
  chrome: 0.6,
  satin: 0.22,
  matte: 0.06,
};

/**
 * Renders one car-type silhouette (identical shape to the selector's
 * `CarTypeIcon`) filled with an arbitrary wrap color, on a studio backdrop.
 * Unlike `CarTypeIcon`'s flat `currentColor` fill, this keeps tires dark, adds
 * a floor shadow + outline so light wraps stay visible, and layers a
 * finish-scaled sheen so gloss vs. matte read differently.
 */
export function RecoloredVehicleSilhouette({
  carType,
  colorHex,
  finish = "gloss",
  className,
}: {
  carType: string;
  colorHex: string;
  finish?: string;
  className?: string;
}) {
  const cfg = CAR_TYPE_ICON_CONFIG[carType];
  if (!cfg) return null;

  // Unique per instance so the two sliders (before/after) never share defs ids.
  const uid = `${carType.replace(/[^a-z]/gi, "")}-${finish}`;
  const sheenId = `sheen-${uid}`;
  const sheenOpacity = FINISH_SHEEN[finish] ?? FINISH_SHEEN.gloss;

  const shadow = (
    <ellipse
      cx={VIEW_WIDTH / 2}
      cy={GROUND_Y + 9}
      rx={(cfg.tailX - cfg.noseX) / 2}
      ry={4}
      fill="rgba(0,0,0,0.18)"
    />
  );

  const sheenDef = (
    <defs>
      <linearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity={sheenOpacity} />
        <stop offset="0.5" stopColor="#ffffff" stopOpacity={sheenOpacity * 0.15} />
        <stop offset="1" stopColor="#000000" stopOpacity={0.1} />
      </linearGradient>
    </defs>
  );

  if (carType === "Open Wheel") {
    const { bodyPath, wheelFrontX, wheelRearX, wheelR } = buildOpenWheelSilhouette(cfg);
    return (
      <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} className={className} aria-hidden="true">
        {sheenDef}
        {shadow}
        <rect x={cfg.noseX - 6} y={GROUND_Y - wheelR - 8} width={16} height={3.5} rx={1} fill={colorHex} />
        <rect x={cfg.tailX - 8} y={GROUND_Y - wheelR - 13} width={18} height={3.5} rx={1} fill={colorHex} />
        <path d={bodyPath} fill={colorHex} stroke="rgba(0,0,0,0.35)" strokeWidth={0.75} />
        <path d={bodyPath} fill={`url(#${sheenId})`} />
        <circle cx={wheelFrontX} cy={GROUND_Y} r={wheelR} fill={TIRE_FILL} />
        <circle cx={wheelRearX} cy={GROUND_Y} r={wheelR} fill={TIRE_FILL} />
      </svg>
    );
  }

  const { bodyPath, mirrorPath, wheelFrontX, wheelRearX, wheelR, hoodX } = buildSilhouette(cfg);

  return (
    <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} className={className} aria-hidden="true">
      {sheenDef}
      {shadow}
      {cfg.roofRails && (
        <rect
          x={cfg.noseX + (cfg.tailX - cfg.noseX) * cfg.roofStartFrac + 6}
          y={cfg.roofY - 3}
          width={(cfg.tailX - cfg.noseX) * (cfg.roofEndFrac - cfg.roofStartFrac) - 12}
          height={2.5}
          rx={1.25}
          fill={colorHex}
        />
      )}
      {cfg.hoodScoop && (
        <rect x={hoodX - 7} y={cfg.hoodY - 4} width={14} height={5} rx={1.5} fill={colorHex} />
      )}
      <path d={bodyPath} fillRule="evenodd" fill={colorHex} stroke="rgba(0,0,0,0.35)" strokeWidth={0.75} />
      <path d={bodyPath} fillRule="evenodd" fill={`url(#${sheenId})`} />
      {mirrorPath && <path d={mirrorPath} fill={colorHex} />}
      {cfg.spareTire && (
        <circle cx={cfg.tailX + wheelR * 0.45} cy={GROUND_Y - wheelR - 1} r={wheelR * 0.55} fill={colorHex} />
      )}
      <circle cx={wheelFrontX} cy={GROUND_Y} r={wheelR} fill={TIRE_FILL} />
      <circle cx={wheelRearX} cy={GROUND_Y} r={wheelR} fill={TIRE_FILL} />
    </svg>
  );
}

/** Framed studio backdrop wrapper so the silhouette fills a CompareSlider panel. */
export function SilhouetteStudio({
  carType,
  colorHex,
  finish,
  className,
}: {
  carType: string;
  colorHex: string;
  finish?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center rounded-lg bg-gradient-to-b from-neutral-100 to-neutral-300",
        className,
      )}
    >
      <RecoloredVehicleSilhouette
        carType={carType}
        colorHex={colorHex}
        finish={finish}
        className="h-auto w-full max-w-[90%]"
      />
    </div>
  );
}
