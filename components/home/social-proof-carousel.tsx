"use client";

import Image from "next/image";
import { RatingStars } from "@/components/ui/rating-stars";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeTestimonial } from "@/lib/i18n/localize";
import type { Testimonial } from "@/lib/cms/types";

export function SocialProofCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const { language, t } = useLanguage();
  const localized = testimonials.map((item) => localizeTestimonial(item, language));
  const loop = [...localized, ...localized];

  return (
    <section aria-labelledby="social-proof-heading" className="overflow-hidden py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="social-proof-heading" className="font-display text-4xl tracking-wide sm:text-5xl">
          {t("socialProof.heading")}
        </h2>
        <p className="mt-2 max-w-xl text-foreground-muted">{t("socialProof.subheading")}</p>
      </div>

      <div className="mt-8 [mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent)]">
        <ul className="marquee-track flex w-max gap-5 px-4" aria-label={t("socialProof.customerBuilds")}>
          {loop.map((item, i) => (
            <li
              key={`${item.id}-${i}`}
              aria-hidden={i >= testimonials.length}
              className="w-72 shrink-0 rounded-2xl border border-border bg-surface-raised p-5"
            >
              <div className="relative mb-4 h-36 w-full overflow-hidden rounded-xl bg-surface">
                <Image
                  src={item.image}
                  alt={`${item.vehicle} wrap by ${item.name}`}
                  fill
                  sizes="288px"
                  className="object-contain p-4"
                />
              </div>
              <RatingStars rating={item.rating} className="mb-2" />
              <p className="text-sm">&ldquo;{item.quote}&rdquo;</p>
              <p className="mt-3 text-xs font-medium text-foreground-muted">
                {item.name} · {item.vehicle}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
