"use client";

import { useId } from "react";
import type { FinishKey } from "@/lib/commerce/types";

/** White-highlight strength per finish — gloss pops, matte stays flat. */
const FINISH_SHEEN: Record<FinishKey, { roll: number; sheet: number }> = {
  gloss: { roll: 0.5, sheet: 0.26 },
  satin: { roll: 0.28, sheet: 0.15 },
  matte: { roll: 0.1, sheet: 0.06 },
  chrome: { roll: 0.8, sheet: 0.45 },
  carbon: { roll: 0.26, sheet: 0.12 },
  colorShift: { roll: 0.42, sheet: 0.22 },
};

/**
 * Product-photo style rendering of the vinyl itself: a roll of film lying
 * diagonally over its unrolled sheet on gridded backing paper. Drawn as SVG
 * from the product's colorHex + finish, so every catalog entry gets an image
 * without hotlinking retailer photos.
 */
export function WrapRollImage({
  colorHex,
  finish,
  alt,
  className,
}: {
  colorHex: string;
  finish: FinishKey;
  alt: string;
  className?: string;
}) {
  const uid = useId();
  const id = (name: string) => `${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;
  const sheen = FINISH_SHEEN[finish];

  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label={alt}
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {/* Printed alignment grid on the backing paper */}
        <pattern id={id("grid")} width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M44 0H0v44" fill="none" stroke="#c9c4ba" strokeWidth="1" />
          <path d="M0 0l44 44M44 0L0 44" stroke="#dad6cd" strokeWidth="0.5" />
        </pattern>
        {/* Cylinder shading: dark top edge, highlight band, dark underside */}
        <linearGradient id={id("roll-shade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.32" />
          <stop offset="0.22" stopColor="#000" stopOpacity="0.04" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={id("roll-sheen")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.34" stopColor="#fff" stopOpacity={sheen.roll} />
          <stop offset="0.48" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* Diagonal light streak across the unrolled sheet */}
        <linearGradient id={id("sheet-sheen")} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0.25" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity={sheen.sheet} />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* Contact shadow cast by the roll onto the sheet */}
        <linearGradient id={id("contact")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        {finish === "carbon" && (
          <pattern
            id={id("weave")}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="14" height="14" fill="#000" fillOpacity="0.22" />
            <rect width="7" height="7" fill="#fff" fillOpacity="0.16" />
            <rect x="7" y="7" width="7" height="7" fill="#fff" fillOpacity="0.09" />
          </pattern>
        )}
        {finish === "colorShift" && (
          <linearGradient id={id("shift")} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#26e0d8" stopOpacity="0.4" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#8b2fd6" stopOpacity="0.4" />
          </linearGradient>
        )}
      </defs>

      {/* Backing paper */}
      <rect width="400" height="400" fill="#efece6" />
      <rect width="400" height="400" fill={url("grid")} />

      <g transform="rotate(-16 200 200)">
        {/* Unrolled sheet lying on the mat, ending before the bottom edge */}
        <g>
          <rect x="-80" y="342" width="560" height="14" fill={url("contact")} opacity="0.5" />
          <rect x="-80" y="190" width="560" height="152" fill={colorHex} />
          <rect x="-80" y="190" width="560" height="152" fill={url("sheet-sheen")} />
          {finish === "carbon" && (
            <rect x="-80" y="190" width="560" height="152" fill={url("weave")} />
          )}
          {finish === "colorShift" && (
            <rect x="-80" y="190" width="560" height="152" fill={url("shift")} />
          )}
        </g>

        {/* Shadow under the roll */}
        <rect x="-80" y="222" width="560" height="34" fill={url("contact")} />

        {/* The roll itself */}
        <g>
          <rect x="-80" y="128" width="560" height="98" rx="49" fill={colorHex} />
          <rect x="-80" y="128" width="560" height="98" rx="49" fill={url("roll-shade")} />
          {finish === "carbon" && (
            <rect x="-80" y="128" width="560" height="98" rx="49" fill={url("weave")} />
          )}
          {finish === "colorShift" && (
            <rect x="-80" y="128" width="560" height="98" rx="49" fill={url("shift")} />
          )}
          <rect x="-80" y="128" width="560" height="98" rx="49" fill={url("roll-sheen")} />
          {/* Sliver of white liner peeling off the back of the roll */}
          <rect x="-80" y="218" width="560" height="7" fill="#fbfaf7" />
          <rect x="-80" y="225" width="560" height="3" fill="#00000022" />
        </g>
      </g>
    </svg>
  );
}
