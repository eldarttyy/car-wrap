"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FinishKey } from "@/lib/commerce/types";

const FINISH_TEXTURE: Record<FinishKey, string> = {
  gloss: "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0) 55%)",
  matte: "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0) 60%)",
  satin: "linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0) 55%)",
  chrome:
    "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.1) 40%, rgba(255,255,255,0.7) 60%, rgba(255,255,255,0.1) 80%)",
  carbon:
    "repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0 2px, rgba(0,0,0,0.1) 2px 4px)",
  colorShift: "linear-gradient(135deg, rgba(255,255,255,0.5), rgba(120,60,255,0.35) 60%)",
};

export function Swatch({
  colorHex,
  finish,
  label,
  selected,
  size = "md",
  onSelect,
}: {
  colorHex: string;
  finish: FinishKey;
  label: string;
  selected?: boolean;
  size?: "sm" | "md" | "lg";
  onSelect?: () => void;
}) {
  const dimensions = { sm: "h-8 w-8", md: "h-10 w-10", lg: "h-12 w-12" }[size];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      title={label}
      onClick={onSelect}
      className={cn(
        "relative shrink-0 rounded-full transition-transform duration-150 hover:scale-110 focus-visible:scale-110",
        dimensions,
      )}
    >
      <span
        className="absolute inset-0 rounded-full ring-1 ring-black/10 dark:ring-white/15"
        style={{ backgroundColor: colorHex, backgroundImage: FINISH_TEXTURE[finish] }}
      />
      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute inset-0 flex items-center justify-center rounded-full ring-2 ring-accent-500 ring-offset-2 ring-offset-background"
        >
          <Check
            className="h-1/2 w-1/2 drop-shadow"
            style={{ color: isLight(colorHex) ? "#111" : "#fff" }}
          />
        </motion.span>
      )}
    </button>
  );
}

function isLight(hex: string): boolean {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}
