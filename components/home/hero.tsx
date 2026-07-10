"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { ColorTintedImage } from "@/components/ui/color-tinted-image";
import { LinkButton } from "@/components/ui/link-button";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeHero } from "@/lib/i18n/localize";
import type { HeroContent } from "@/lib/cms/types";

// Hides the hero's "Shop wraps" CTA from the live site without removing the
// /shop-wraps route/page or any of its components. Flip back to true to re-enable.
const SHOW_SHOP_WRAPS = false;

export function Hero({ content: rawContent }: { content: HeroContent }) {
  const { language, t } = useLanguage();
  const content = localizeHero(rawContent, language);
  const rootRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const words = content.headline.split(" ");

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      if (prefersReducedMotion()) return;
      const gsapModule = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      const gsap = gsapModule.default;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(eyebrowRef.current, { opacity: 0, y: 16, duration: 0.5 })
          .from(
            headlineRef.current?.querySelectorAll("[data-word]") ?? [],
            { yPercent: 110, duration: 0.7, stagger: 0.08 },
            "-=0.25",
          )
          .from(subRef.current, { opacity: 0, y: 16, duration: 0.5 }, "-=0.35")
          .from(ctaRef.current, { opacity: 0, y: 16, duration: 0.5 }, "-=0.35")
          .from(imageRef.current, { opacity: 0, scale: 1.06, duration: 1 }, "-=0.9");

        if (imageRef.current) {
          gsap.to(imageRef.current, {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      }, rootRef);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label={t("hero.ariaLabel")}
      className="relative flex min-h-[92svh] items-center overflow-hidden bg-neutral-950 text-white"
    >
      <div ref={imageRef} className="absolute inset-0">
        <ColorTintedImage
          src={content.image}
          alt=""
          colorHex="#ff4415"
          finish="gloss"
          priority
          className="h-full w-full scale-125 opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-neutral-950/70" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <p
          ref={eyebrowRef}
          className="text-xs font-medium uppercase tracking-[0.2em] text-accent-400 sm:text-sm"
        >
          {content.eyebrow}
        </p>
        <h1
          ref={headlineRef}
          className="mt-4 max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-wide sm:text-6xl md:text-7xl lg:text-8xl"
        >
          {words.map((word, i) => (
            <span key={`word-${i}-${word}`} className="mr-3 inline-block overflow-hidden align-bottom sm:mr-4">
              <span data-word className="inline-block">
                {word}
              </span>
            </span>
          ))}
        </h1>
        <p ref={subRef} className="mt-6 max-w-xl text-base text-neutral-200 sm:text-lg">
          {content.subheadline}
        </p>
        <div ref={ctaRef} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          {SHOW_SHOP_WRAPS && (
            <LinkButton
              href={content.primaryCta.href}
              variant="primary"
              size="lg"
              magnetic
              className="w-full sm:w-auto"
            >
              {content.primaryCta.label}
            </LinkButton>
          )}
          <LinkButton
            href={content.secondaryCta.href}
            variant="outline"
            size="lg"
            className="w-full border-white/30 text-white hover:bg-white/10 sm:w-auto"
          >
            {content.secondaryCta.label}
          </LinkButton>
        </div>
      </div>

      <a
        href="#catalog"
        aria-label={t("hero.scrollToCatalog")}
        className="absolute bottom-6 left-1/2 flex h-11 w-11 -translate-x-1/2 animate-bounce items-center justify-center rounded-full border border-white/20 text-white/80 hover:text-white sm:bottom-8"
      >
        <ChevronDown className="h-5 w-5" />
      </a>
    </section>
  );
}
