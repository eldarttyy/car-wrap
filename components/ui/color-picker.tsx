"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";

const HEX_RE = /^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

function normalizeHex(raw: string): string | null {
  const match = raw.trim().match(HEX_RE);
  if (!match) return null;
  const hex = match[1];
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  return `#${full.toLowerCase()}`;
}

/**
 * Free-form color entry to complement the fixed swatch list: a native color
 * wheel (styled as one more swatch) plus a hex field. Both apply live via
 * `onChange`; `selected` mirrors the Swatch selection ring so the picker
 * reads as part of the same radio group.
 */
export function ColorPicker({
  value,
  selected,
  onChange,
  className,
}: {
  /** Current color shown in the wheel/hex field (a valid #rrggbb). */
  value: string;
  /** Whether the custom color (vs. a preset swatch) is what's applied. */
  selected?: boolean;
  onChange: (hex: string) => void;
  className?: string;
}) {
  const { t } = useLanguage();
  const [hexText, setHexText] = useState(value);

  // Keep the text field in sync when the color changes elsewhere
  // (wheel drag, or a swatch click switching the preview color).
  useEffect(() => {
    setHexText(value);
  }, [value]);

  const commitHex = (raw: string) => {
    const hex = normalizeHex(raw);
    if (hex) onChange(hex);
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span
        className={cn(
          "relative h-10 w-10 shrink-0 rounded-full transition-transform duration-150 hover:scale-110",
          selected && "ring-2 ring-accent-500 ring-offset-2 ring-offset-background",
        )}
        title={t("colorPicker.label")}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-black/10 dark:ring-white/15"
          style={{
            background: `conic-gradient(#f43f5e, #f59e0b, #84cc16, #14b8a6, #3b82f6, #a855f7, #f43f5e)`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] rounded-full ring-1 ring-black/20"
          style={{ backgroundColor: value }}
        />
        <input
          type="color"
          value={value}
          aria-label={t("colorPicker.pickerAria")}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </span>
      <input
        type="text"
        value={hexText}
        aria-label={t("colorPicker.hexAria")}
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => {
          setHexText(event.target.value);
          commitHex(event.target.value);
        }}
        onBlur={() => setHexText(value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") commitHex(hexText);
        }}
        className="w-24 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-mono text-sm uppercase text-foreground outline-none focus:border-accent-500"
      />
    </div>
  );
}
