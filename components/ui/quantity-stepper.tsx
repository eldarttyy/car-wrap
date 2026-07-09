"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  label,
  size = "sm",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  label: string;
  size?: "sm" | "md";
}) {
  const { t } = useLanguage();
  const isSmall = size === "sm";
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center rounded-full border border-border"
    >
      <button
        type="button"
        aria-label={t("cart.decreaseQuantity")}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          "flex items-center justify-center hover:text-accent-500 disabled:opacity-40",
          isSmall ? "h-9 w-9" : "h-11 w-11",
        )}
      >
        <Minus className={isSmall ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      <span
        aria-live="polite"
        className={cn("text-center tabular-nums", isSmall ? "w-6 text-sm" : "w-8 text-base")}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label={t("cart.increaseQuantity")}
        onClick={() => onChange(value + 1)}
        className={cn(
          "flex items-center justify-center hover:text-accent-500",
          isSmall ? "h-9 w-9" : "h-11 w-11",
        )}
      >
        <Plus className={isSmall ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
    </div>
  );
}
