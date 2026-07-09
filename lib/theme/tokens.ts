/**
 * Single source of truth for design tokens. `app/globals.css` mirrors these
 * values into a Tailwind v4 `@theme` block so utility classes and any raw JS
 * that needs numeric/hex values (canvas compositing, GSAP color tweens, chart
 * libs) never drift out of sync.
 */

export const neutral = {
  0: "#ffffff",
  50: "#f6f6f7",
  100: "#e9e9ec",
  200: "#d3d3d9",
  300: "#adadb8",
  400: "#82828f",
  500: "#5f5f6b",
  600: "#454550",
  700: "#302f38",
  800: "#1e1d24",
  900: "#131218",
  950: "#0a090d",
} as const;

export const accent = {
  50: "#fff2ec",
  100: "#ffe0d1",
  200: "#ffbfa3",
  300: "#ff9770",
  400: "#ff6a3d",
  500: "#ff4415",
  600: "#e62f04",
  700: "#bd2404",
  800: "#94200a",
  900: "#791e0d",
  950: "#420b03",
} as const;

export const signal = {
  info: "#3b82f6",
  success: "#22c55e",
  warning: "#f59e0b",
  danger: "#ef4444",
} as const;

/** Representative base hues for the finish/color explorer + swatch wall. */
export const finishes = {
  gloss: { label: "Gloss", base: "#101012", sheen: 0.85 },
  matte: { label: "Matte", base: "#1c1b1f", sheen: 0.15 },
  satin: { label: "Satin", base: "#232227", sheen: 0.45 },
  chrome: { label: "Chrome", base: "#c9ccd1", sheen: 1 },
  carbon: { label: "Carbon Fiber", base: "#15151a", sheen: 0.5 },
  colorShift: { label: "Color-Shift", base: "#5b3df5", sheen: 0.9 },
} as const;

export const radius = {
  sm: "0.25rem",
  md: "0.5rem",
  lg: "0.875rem",
  xl: "1.5rem",
  full: "9999px",
} as const;

export const shadow = {
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.06)",
  md: "0 4px 12px -2px rgb(0 0 0 / 0.12)",
  lg: "0 16px 40px -8px rgb(0 0 0 / 0.25)",
  glow: "0 0 0 1px rgb(255 68 21 / 0.4), 0 8px 30px -4px rgb(255 68 21 / 0.35)",
} as const;

export const motion = {
  duration: {
    instant: 0.1,
    fast: 0.2,
    base: 0.35,
    slow: 0.6,
    reveal: 1.1,
  },
  ease: {
    standard: [0.4, 0, 0.2, 1],
    emphasized: [0.16, 1, 0.3, 1],
    spring: { type: "spring", stiffness: 260, damping: 24 },
  },
} as const;

export const font = {
  sans: "var(--font-sans)",
  display: "var(--font-display)",
} as const;

export const tokens = { neutral, accent, signal, finishes, radius, shadow, motion, font };
export type Tokens = typeof tokens;
