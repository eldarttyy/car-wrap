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
 * Recolors the masked region of `photo` to `targetHex`, blending by the
 * mask's alpha so feathered/antialiased mask edges stay soft. Returns a new
 * ImageData — the input is never mutated, so callers can cache and reuse it
 * across color changes.
 */
export function recolorImageData(photo: ImageData, mask: ImageData, targetHex: string): ImageData {
  const target = rgbToHsl(hexToRgb(targetHex));
  const src = photo.data;
  const maskData = mask.data;
  const out = new Uint8ClampedArray(src);

  for (let i = 0; i < src.length; i += 4) {
    const coverage = maskData[i + 3] / 255;
    if (coverage <= 0) continue;

    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];
    const { l: l0 } = rgbToHsl({ r, g, b });
    const l2 = remapLightness(l0, target.l);
    const recolored = hslToRgb({ h: target.h, s: target.s, l: l2 });

    out[i] = Math.round(r * (1 - coverage) + recolored.r * coverage);
    out[i + 1] = Math.round(g * (1 - coverage) + recolored.g * coverage);
    out[i + 2] = Math.round(b * (1 - coverage) + recolored.b * coverage);
  }

  return new ImageData(out, photo.width, photo.height);
}
