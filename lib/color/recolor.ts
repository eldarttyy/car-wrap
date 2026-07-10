export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "");
  const full = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean;
  const int = parseInt(full, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) return { h: 0, s: 0, l };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
  }
  return { h: h / 6, s, l };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}

/**
 * A literal "keep the photo's original lightness, swap in the swatch's hue
 * and saturation" pass (equivalent to CSS mix-blend-mode: color) breaks down
 * for achromatic swatches: black and white both have saturation 0, so hue is
 * undefined and the result collapses to the same grayscale value regardless
 * of which one was picked. Bending the original lightness toward the
 * swatch's own lightness (an overlay-style remap) keeps relative shading
 * (highlights stay lighter than shadows) while still making black read as
 * black and white read as white.
 */
function remapLightness(l0: number, targetL: number): number {
  return l0 <= 0.5 ? 2 * l0 * targetL : 1 - 2 * (1 - l0) * (1 - targetL);
}

/**
 * A photo's body panels sit wherever the original paint put them on the
 * lightness axis (a red car's midtone is ~0.4, a white van's is ~0.85), so
 * remapping raw lightness would make the same swatch come out darker on one
 * vehicle than another. Prepared sources normalize for this: the mask
 * region's median lightness is gamma-mapped to 0.5, so the "typical" body
 * pixel of ANY vehicle lands exactly on the selected color, and shading
 * spreads around it.
 */
export interface PreparedRecolorSource {
  width: number;
  height: number;
  /** Original photo RGBA, untouched — copied fresh into every output frame. */
  base: Uint8ClampedArray;
  /** RGBA byte offsets of pixels with mask coverage > 0. */
  offsets: Uint32Array;
  /** Mask alpha (0–255) per masked pixel, for soft feathered edges. */
  coverage: Uint8Array;
  /** Normalized lightness (0–255) per masked pixel; 128 ≈ body midtone. */
  lightness: Uint8Array;
}

/**
 * One-time analysis of a photo + body-panel mask. O(pixels); do it once per
 * vehicle and cache — recolorImageData then only touches masked pixels.
 */
export function prepareRecolorSource(photo: ImageData, mask: ImageData): PreparedRecolorSource {
  const src = photo.data;
  const maskData = mask.data;
  const total = photo.width * photo.height;

  let count = 0;
  for (let p = 0; p < total; p++) {
    if (maskData[p * 4 + 3] > 0) count++;
  }

  const offsets = new Uint32Array(count);
  const coverage = new Uint8Array(count);
  const rawL = new Float32Array(count);
  const solidL: number[] = [];

  let k = 0;
  for (let p = 0; p < total; p++) {
    const a = maskData[p * 4 + 3];
    if (a === 0) continue;
    const i = p * 4;
    const max = Math.max(src[i], src[i + 1], src[i + 2]);
    const min = Math.min(src[i], src[i + 1], src[i + 2]);
    // The mask's RGB is a baked lightness scale (255 = leave unchanged) —
    // regions with blotchy shadow reflections ship values < 255 so every
    // wrap color shades them as one continuous panel.
    const l = ((max + min) / 510) * (maskData[i] / 255);
    offsets[k] = i;
    coverage[k] = a;
    rawL[k] = l;
    if (a >= 200) solidL.push(l);
    k++;
  }

  // Anchor on the body's typical *lit* panel, not the median: shadowed
  // underbody pixels drag the median well below the surface an eyedropper
  // would sample, which made bright-sun photos render too light. P65 of the
  // solid-mask lightness tracks the dominant panel across all six photos.
  solidL.sort((a, b) => a - b);
  const anchor = solidL.length > 0 ? solidL[Math.floor(0.65 * (solidL.length - 1))] : 0.5;
  const ref = Math.min(0.92, Math.max(0.08, anchor));
  const gamma = Math.log(0.5) / Math.log(ref);

  const lightness = new Uint8Array(count);
  for (let j = 0; j < count; j++) {
    lightness[j] = Math.round(Math.pow(rawL[j], gamma) * 255);
  }

  return {
    width: photo.width,
    height: photo.height,
    base: new Uint8ClampedArray(src),
    offsets,
    coverage,
    lightness,
  };
}

/**
 * Recolors the masked body panels to `targetHex`, preserving the photo's
 * shading. Per-pixel work is a 256-entry LUT lookup: the LUT holds the
 * target color re-lit at every possible normalized lightness (overlay
 * remap), so a pixel at the body's midtone comes out at exactly `targetHex`,
 * highlights stay bright, shadows stay deep. Mask alpha soft-blends edges.
 * Returns a new ImageData; the prepared source is never mutated.
 */
export function recolorImageData(source: PreparedRecolorSource, targetHex: string): ImageData {
  const target = rgbToHsl(hexToRgb(targetHex));

  const lut = new Uint8ClampedArray(256 * 3);
  for (let t = 0; t < 256; t++) {
    const l = remapLightness(t / 255, target.l);
    const { r, g, b } = hslToRgb({ h: target.h, s: target.s, l });
    lut[t * 3] = r;
    lut[t * 3 + 1] = g;
    lut[t * 3 + 2] = b;
  }

  const out = new Uint8ClampedArray(source.base);
  const { offsets, coverage, lightness } = source;

  for (let j = 0; j < offsets.length; j++) {
    const i = offsets[j];
    const t = lightness[j] * 3;
    const a = coverage[j] / 255;
    if (a >= 1) {
      out[i] = lut[t];
      out[i + 1] = lut[t + 1];
      out[i + 2] = lut[t + 2];
    } else {
      out[i] = out[i] * (1 - a) + lut[t] * a;
      out[i + 1] = out[i + 1] * (1 - a) + lut[t + 1] * a;
      out[i + 2] = out[i + 2] * (1 - a) + lut[t + 2] * a;
    }
  }

  return new ImageData(out, source.width, source.height);
}
