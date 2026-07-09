import Image from "next/image";
import type { CSSProperties } from "react";
import type { FinishKey } from "@/lib/commerce/types";

/**
 * Real product photography has no alpha channel, so it can't mask itself —
 * every pixel is opaque and the tint would cover the whole frame. These
 * hand-traced silhouettes isolate just the vehicle body in each stock photo.
 */
const VEHICLE_PHOTO_MASKS: Record<string, string> = {
  "/images/vehicles/car.jpg": "/images/vehicles/car-mask.svg",
  "/images/vehicles/suv.jpg": "/images/vehicles/suv-mask.svg",
  "/images/vehicles/truck.jpg": "/images/vehicles/truck-mask.svg",
  "/images/vehicles/motorcycle.jpg": "/images/vehicles/motorcycle-mask.svg",
  "/images/vehicles/van.jpg": "/images/vehicles/van-mask.svg",
  "/images/vehicles/boat.jpg": "/images/vehicles/boat-mask.svg",
};

const FINISH_OVERLAY: Record<FinishKey, string> = {
  gloss: "linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0.25) 70%)",
  matte: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 50%)",
  satin: "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%)",
  chrome:
    "linear-gradient(120deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.1) 35%, rgba(255,255,255,0.75) 55%, rgba(255,255,255,0.1) 80%)",
  carbon: "repeating-linear-gradient(45deg, rgba(255,255,255,0.1) 0 2px, rgba(0,0,0,0.15) 2px 4px)",
  colorShift:
    "linear-gradient(135deg, rgba(255,255,255,0.45) 0%, rgba(120,80,255,0.3) 50%, rgba(255,255,255,0.2) 100%)",
};

/**
 * Renders a grayscale base photo/silhouette with a live color + finish tint
 * applied via CSS masking + blend modes — the swap that drives the color
 * explorer, product cards, and category tiles without per-color photography.
 */
export function ColorTintedImage({
  src,
  alt,
  colorHex,
  finish,
  className,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  src: string;
  alt: string;
  colorHex: string;
  finish: FinishKey;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const maskSrc = VEHICLE_PHOTO_MASKS[src] ?? src;

  const maskStyle: CSSProperties = {
    WebkitMaskImage: `url(${maskSrc})`,
    maskImage: `url(${maskSrc})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };

  return (
    <div className={className} style={{ position: "relative" }}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-contain" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ ...maskStyle, backgroundColor: colorHex, mixBlendMode: "color" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ ...maskStyle, backgroundImage: FINISH_OVERLAY[finish], mixBlendMode: "overlay" }}
      />
    </div>
  );
}
