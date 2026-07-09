"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { t } = useLanguage();
  return (
    <div
      role="status"
      aria-label={t("common.loading")}
      className={cn("animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-800", className)}
      {...props}
    />
  );
}
