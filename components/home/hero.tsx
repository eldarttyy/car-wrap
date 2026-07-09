"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { ColorTintedImage } from "@/components/ui/color-tinted-image";
import { LinkButton } from "@/components/ui/link-button";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeHero } from "@/lib/i18n/localize";
import type { HeroContent } from "@/lib/cms/types";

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
      className="relative flex min-h-[92vh] items-center overflow-hidden bg-neutral-950 text-white"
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

      <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <p ref={eyebrowRef} className="text-sm font-medium uppercase tracking-[0.2em] text-accent-400">
          {content.eyebrow}
        </p>
        <h1
          ref={headlineRef}
          className="mt-4 max-w-3xl font-display text-6xl uppercase leading-[0.95] tracking-wide sm:text-8xl"
        >
          {words.map((word, i) => (
            <span key={i} className="mr-4 inline-block overflow-hidden align-bottom">
              <span data-word className="inline-block">
                {word}
              </span>
            </span>
          ))}
        </h1>
        <p ref={subRef} className="mt-6 max-w-xl text-lg text-neutral-200">
          {content.subheadline}
        </p>
        <div ref={ctaRef} className="mt-8 flex flex-wrap items-center gap-4">
          <LinkButton href={content.primaryCta.href} variant="primary" size="lg" magnetic>
            {content.primaryCta.label}
          </LinkButton>
          <LinkButton
            href={content.secondaryCta.href}
            variant="outline"
            size="lg"
            className="border-white/30 text-white hover:bg-white/10"
          >
            {content.secondaryCta.label}
          </LinkButton>
        </div>
      </div>

      <a
        href="#catalog"
        aria-label={t("hero.scrollToCatalog")}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce rounded-full border border-white/20 p-2 text-white/80 hover:text-white"
      >
        <ChevronDown className="h-5 w-5" />
      </a>
    </section>
  );
}
