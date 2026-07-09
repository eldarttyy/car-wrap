"use client";

import { RatingStars } from "@/components/ui/rating-stars";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeReview } from "@/lib/i18n/localize";
import type { Review } from "@/lib/reviews/types";

export function ReviewsSection({
  rating,
  reviewCount,
  reviews,
}: {
  rating: number;
  reviewCount: number;
  reviews: Review[];
}) {
  const { language, t } = useLanguage();
  const localizedReviews = reviews.map((review) => localizeReview(review, language));

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-20 border-t border-border pt-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="reviews-heading" className="font-display text-3xl tracking-wide">
          {t("reviews.heading")}
        </h2>
        <RatingStars rating={rating} reviewCount={reviewCount} />
      </div>

      {localizedReviews.length === 0 ? (
        <p className="mt-6 text-foreground-muted">{t("reviews.empty")}</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {localizedReviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-border bg-surface-raised p-5">
              <RatingStars rating={review.rating} />
              <p className="mt-3 font-medium">{review.title}</p>
              <p className="mt-1 text-sm text-foreground-muted">{review.body}</p>
              <p className="mt-3 text-xs text-foreground-muted">
                {review.author} ·{" "}
                <time dateTime={review.date}>
                  {new Date(review.date).toLocaleDateString(language === "ru" ? "ru-RU" : "en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </time>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
