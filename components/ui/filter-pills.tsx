"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";

export interface PillOption {
  value: string;
  label: string;
  count?: number;
}

export function FilterPills({
  options,
  value,
  onChange,
  layoutId,
  className,
}: {
  options: PillOption[];
  value: string;
  onChange: (value: string) => void;
  layoutId?: string;
  className?: string;
}) {
  const { t } = useLanguage();
  const generatedId = useId();
  const indicatorId = layoutId ?? `pill-indicator-${generatedId}`;

  return (
    <div
      role="tablist"
      aria-label={t("common.filterCategories")}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
              selected ? "text-neutral-950" : "text-foreground-muted hover:text-foreground",
            )}
          >
            {selected && (
              <motion.span
                layoutId={indicatorId}
                className="absolute inset-0 rounded-full bg-accent-500"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {option.label}
              {option.count !== undefined && (
                <span className={cn("text-xs", selected ? "text-neutral-950/80" : "text-foreground-muted/70")}>
                  {option.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
