"use client";

import { useEffect, useRef, useState } from "react";
import { recolorImageData } from "@/lib/color/recolor";

interface LoadedAssets {
  width: number;
  height: number;
  photoData: ImageData;
  maskData: ImageData;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

// Keyed by "photoSrc|maskSrc" so re-selecting a vehicle/color never re-decodes
// the same photo — only the (cheap) pixel recolor pass reruns.
const assetCache = new Map<string, Promise<LoadedAssets>>();

function loadAssets(photoSrc: string, maskSrc: string): Promise<LoadedAssets> {
  const cacheKey = `${photoSrc}|${maskSrc}`;
  const cached = assetCache.get(cacheKey);
  if (cached) return cached;

  const pending = (async () => {
    const [photoImg, maskImg] = await Promise.all([loadImage(photoSrc), loadImage(maskSrc)]);
    const width = photoImg.naturalWidth;
    const height = photoImg.naturalHeight;

    const photoCanvas = document.createElement("canvas");
    photoCanvas.width = width;
    photoCanvas.height = height;
    const photoCtx = photoCanvas.getContext("2d")!;
    photoCtx.drawImage(photoImg, 0, 0, width, height);

    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = width;
    maskCanvas.height = height;
    const maskCtx = maskCanvas.getContext("2d")!;
    maskCtx.drawImage(maskImg, 0, 0, width, height);

    return {
      width,
      height,
      photoData: photoCtx.getImageData(0, 0, width, height),
      maskData: maskCtx.getImageData(0, 0, width, height),
    };
  })();

  assetCache.set(cacheKey, pending);
  return pending;
}

/**
 * Drop-in "Wrapped" preview: draws the stock photo's masked body panel
 * recolored to `colorHex`, keeping the photo's original shading (see
 * lib/color/recolor.ts) instead of a flat fill. Pair with a plain <Image>
 * of the same src as CompareSlider's "before" to get the Stock|Wrapped
 * comparison.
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
  const [assets, setAssets] = useState<LoadedAssets | null>(null);

  useEffect(() => {
    let cancelled = false;
    setAssets(null);
    loadAssets(src, maskSrc).then((loaded) => {
      if (!cancelled) setAssets(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [src, maskSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!assets || !canvas) return;
    canvas.width = assets.width;
    canvas.height = assets.height;
    const ctx = canvas.getContext("2d")!;
    const recolored = recolorImageData(assets.photoData, assets.maskData, colorHex);
    ctx.putImageData(recolored, 0, 0);
  }, [assets, colorHex]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={className ? `${className} h-full w-full object-contain` : "h-full w-full object-contain"}
    />
  );
}
