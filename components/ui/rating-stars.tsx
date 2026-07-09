import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  reviewCount,
  className,
}: {
  rating: number;
  reviewCount?: number;
  className?: string;
}) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <div
      className={cn("flex items-center gap-1.5", className)}
      role="img"
      aria-label={`Rated ${rating} out of 5 stars${reviewCount ? ` from ${reviewCount} reviews` : ""}`}
    >
      <div className="flex" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => {
          const fill = rounded >= i + 1 ? 1 : rounded >= i + 0.5 ? 0.5 : 0;
          return (
            <span key={i} className="relative inline-block h-4 w-4">
              <Star className="absolute inset-0 h-4 w-4 text-neutral-300 dark:text-neutral-600" />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star className="h-4 w-4 fill-accent-500 text-accent-500" />
              </span>
            </span>
          );
        })}
      </div>
      {reviewCount !== undefined && (
        <span className="text-sm text-foreground-muted">({reviewCount})</span>
      )}
    </div>
  );
}
