"use client";

import { useId } from "react";
import type { TintPercent } from "@/lib/retail";

/**
 * Product-photo style rendering of tint film: a glass sample pane over a
 * bright daylight scene, with the film applied to most of it so the VLT
 * darkness reads instantly. Drawn as SVG from the tint percent, so every
 * catalog entry gets an image without hotlinking retailer photos.
 */
export function TintFilmImage({
  tintPercent,
  alt,
  className,
}: {
  tintPercent: TintPercent;
  alt: string;
  className?: string;
}) {
  const uid = useId();
  const id = (name: string) => `${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;
  // VLT = light transmitted, so the film layer blocks the rest.
  const filmOpacity = Math.min(0.96, 1 - tintPercent / 100);

  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label={alt}
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {/* Printed alignment grid on the backing paper — same mat as the wrap rolls */}
        <pattern id={id("grid")} width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M44 0H0v44" fill="none" stroke="#c9c4ba" strokeWidth="1" />
          <path d="M0 0l44 44M44 0L0 44" stroke="#dad6cd" strokeWidth="0.5" />
        </pattern>
        {/* Daylight seen through the glass: sky down to a sunlit horizon */}
        <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fb2ef" />
          <stop offset="0.55" stopColor="#bfe1f8" />
          <stop offset="0.72" stopColor="#f4e3c0" />
          <stop offset="0.78" stopColor="#c9b98f" />
          <stop offset="1" stopColor="#8f9779" />
        </linearGradient>
        <radialGradient id={id("sun")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff8dc" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#ffe9a8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
        {/* Diagonal sheen across the glass pane */}
        <linearGradient id={id("glass-sheen")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* Softer sheen where the film is applied — tint kills reflections */}
        <linearGradient id={id("film-sheen")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={id("pane")}>
          <rect x="52" y="64" width="296" height="272" rx="18" />
        </clipPath>
      </defs>

      {/* Backing paper */}
      <rect width="400" height="400" fill="#efece6" />
      <rect width="400" height="400" fill={url("grid")} />

      {/* Drop shadow under the sample pane */}
      <rect x="60" y="76" width="296" height="272" rx="18" fill="#000" opacity="0.18" />

      {/* Glass pane with the daylight scene behind it */}
      <g clipPath={url("pane")}>
        <rect x="52" y="64" width="296" height="272" fill={url("sky")} />
        <circle cx="128" cy="150" r="64" fill={url("sun")} />
        <circle cx="128" cy="150" r="17" fill="#fff6d8" />
        {/* Distant skyline strip on the horizon */}
        <path
          d="M52 262l34-8 12 8 26-14 18 14 30-6 16 6 28-12 22 12 34-8 18 8 30-10 28 10v74H52z"
          fill="#6d7460"
          opacity="0.55"
        />
        <rect x="52" y="64" width="296" height="272" fill={url("glass-sheen")} />

        {/* Applied film: covers the right side with a straight working edge */}
        <g>
          <rect x="168" y="64" width="180" height="272" fill="#05070a" opacity={filmOpacity} />
          <rect x="168" y="64" width="180" height="272" fill={url("film-sheen")} />
          {/* Squeegee working edge + a sliver of liner curling back */}
          <rect x="164" y="64" width="5" height="272" fill="#fbfaf7" opacity="0.9" />
          <path d="M164 64h5v272h-5c-7-46-7-226 0-272z" fill="#000" opacity="0.25" />
        </g>
      </g>

      {/* Pane frame */}
      <rect
        x="52"
        y="64"
        width="296"
        height="272"
        rx="18"
        fill="none"
        stroke="#2a2c30"
        strokeWidth="5"
      />

      {/* VLT chip, like the printed label on a sample card */}
      <g>
        <rect x="64" y="296" width="104" height="30" rx="15" fill="#17181b" opacity="0.85" />
        <text
          x="116"
          y="316"
          textAnchor="middle"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize="16"
          fontWeight="600"
          fill="#f5f4f0"
        >
          {tintPercent}% VLT
        </text>
      </g>
    </svg>
  );
}
