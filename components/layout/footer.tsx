"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/language-context";

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M15 8h-2a2 2 0 0 0-2 2v2H9v3h2v7h3v-7h2.2l.8-3H14v-1.5A.5.5 0 0 1 14.5 9H15z" />
    </svg>
  );
}

function YoutubeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="2.5" y="6" width="19" height="12" rx="4" />
      <path d="M11 9.5l5 2.5-5 2.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { t } = useLanguage();

  const sitemap = [
    {
      heading: t("footer.services"),
      links: [
        { label: t("footer.getQuote"), href: "mailto:quotes@nopaintwraps.example" },
        { label: t("footer.bookInstall"), href: "/tint-ceramic#quote" },
      ],
    },
    {
      heading: t("footer.shop"),
      links: [
        { label: t("footer.cars"), href: "/?category=car#catalog" },
        { label: t("footer.trucks"), href: "/?category=truck#catalog" },
        { label: t("footer.suvVans"), href: "/?category=suv-van#catalog" },
        { label: t("footer.motorcycles"), href: "/?category=motorcycle#catalog" },
        { label: t("footer.tintCeramic"), href: "/tint-ceramic" },
      ],
    },
    {
      heading: t("footer.support"),
      links: [
        { label: t("footer.findYourFit"), href: "#configurator" },
        { label: t("footer.installationGuides"), href: "#" },
        { label: t("footer.returns"), href: "#" },
        { label: t("footer.contactUs"), href: "#" },
      ],
    },
    {
      heading: t("footer.company"),
      links: [
        { label: t("footer.about"), href: "#" },
        { label: t("footer.careers"), href: "#" },
        { label: t("footer.wholesale"), href: "#" },
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[2fr_3fr]">
          <div>
            <p className="font-display text-2xl tracking-wide">NO PAINT WRAPS</p>
            <p className="mt-3 max-w-sm text-sm text-foreground-muted">{t("footer.tagline")}</p>
            <form
              className="mt-5 flex max-w-sm flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
            >
              <label htmlFor="newsletter-email" className="sr-only">
                {t("footer.emailAddress")}
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("footer.emailPlaceholder")}
                className="h-11 min-w-0 flex-1 rounded-full border border-border bg-surface-raised px-4 text-sm outline-none focus-visible:border-accent-500"
              />
              <Button type="submit" size="sm" variant="primary" className="h-11 shrink-0">
                {submitted ? t("footer.subscribed") : t("footer.signUp")}
              </Button>
            </form>
            <p aria-live="polite" className="mt-2 text-xs text-foreground-muted">
              {submitted ? t("footer.subscribeThanks") : ""}
            </p>

            <div className="mt-6 flex items-center gap-5 text-sm text-foreground-muted">
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4" /> {t("footer.warranty")}
              </span>
            </div>
          </div>

          <nav aria-label={t("footer.sitemap")} className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {sitemap.map((group) => (
              <div key={group.heading}>
                <p className="text-sm font-semibold">{group.heading}</p>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-sm text-foreground-muted hover:text-foreground">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="text-xs text-foreground-muted">
            {t("footer.rightsReserved", { year: new Date().getFullYear() })}
          </p>
          <div className="flex items-center gap-1">
            <a
              href="#"
              aria-label={t("footer.instagram")}
              className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted hover:bg-surface-raised hover:text-foreground"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label={t("footer.facebook")}
              className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted hover:bg-surface-raised hover:text-foreground"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label={t("footer.youtube")}
              className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted hover:bg-surface-raised hover:text-foreground"
            >
              <YoutubeIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
