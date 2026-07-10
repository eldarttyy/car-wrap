"use client";

import { useEffect, useRef } from "react";
import {
  prepareRecolorSource,
  recolorImageData,
  type PreparedRecolorSource,
} from "@/lib/color/recolor";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

// Keyed by "photoSrc|maskSrc" so re-selecting a vehicle never re-decodes or
// re-analyzes the same photo — only the (cheap) LUT recolor pass reruns.
const sourceCache = new Map<string, Promise<PreparedRecolorSource>>();

function loadSource(photoSrc: string, maskSrc: string): Promise<PreparedRecolorSource> {
  const cacheKey = `${photoSrc}|${maskSrc}`;
  const cached = sourceCache.get(cacheKey);
  if (cached) return cached;

  const pending = (async () => {
    const [photoImg, maskImg] = await Promise.all([loadImage(photoSrc), loadImage(maskSrc)]);
    const width = photoImg.naturalWidth;
    const height = photoImg.naturalHeight;

    const draw = (img: HTMLImageElement) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Could not get 2d canvas context");
      ctx.drawImage(img, 0, 0, width, height);
      return ctx.getImageData(0, 0, width, height);
    };

    return prepareRecolorSource(draw(photoImg), draw(maskImg));
  })();

  // Don't cache failures: a transient miss (aborted request, dev-server
  // hiccup) would otherwise blank this vehicle for the whole session.
  pending.catch(() => {
    if (sourceCache.get(cacheKey) === pending) sourceCache.delete(cacheKey);
  });

  sourceCache.set(cacheKey, pending);
  return pending;
}

// Recolored frames per source, so flipping back to a recently used color is
// a pure cache hit (no pixel work at all).
const frameCache = new WeakMap<PreparedRecolorSource, Map<string, ImageData>>();
const MAX_CACHED_FRAMES = 16;

function recoloredFrame(source: PreparedRecolorSource, colorHex: string): ImageData {
  let frames = frameCache.get(source);
  if (!frames) {
    frames = new Map();
    frameCache.set(source, frames);
  }
  const hit = frames.get(colorHex);
  if (hit) return hit;
  const frame = recolorImageData(source, colorHex);
  if (frames.size >= MAX_CACHED_FRAMES) {
    const oldest = frames.keys().next().value;
    if (oldest !== undefined) frames.delete(oldest);
  }
  frames.set(colorHex, frame);
  return frame;
}

/**
 * Drop-in "Wrapped" preview: draws the stock photo with its masked body
 * panels recolored to `colorHex`, keeping the photo's shading (see
 * lib/color/recolor.ts). The previous frame stays on screen until the next
 * one is ready, so rapid color/vehicle switching never flashes an empty or
 * stale-colored canvas. Pair with a plain <Image> of the same src as
 * CompareSlider's "before" to get the Stock|Wrapped comparison.
 */
export function RecoloredVehicleImage({
  src,
  maskSrc,
  colorHex,
  alt,
  className,
}: {
  src: string;
  maskSrc: string;
  colorHex: string;
  alt: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadSource(src, maskSrc)
      .then((source) => {
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        const frame = recoloredFrame(source, colorHex);
        if (canvas.width !== source.width || canvas.height !== source.height) {
          canvas.width = source.width;
          canvas.height = source.height;
        }
        canvas.getContext("2d")?.putImageData(frame, 0, 0);
      })
      .catch((error) => {
        // Keep the previous frame; the next src/color change retries.
        console.warn("RecoloredVehicleImage:", error);
      });
    return () => {
      cancelled = true;
    };
  }, [src, maskSrc, colorHex]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={className ? `${className} h-full w-full object-contain` : "h-full w-full object-contain"}
    />
  );
}
