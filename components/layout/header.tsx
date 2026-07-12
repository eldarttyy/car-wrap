"use client";

import Link from "next/link";
import { Menu, ShoppingBag, User } from "lucide-react";
import { useEffect, useState } from "react";
import { MegaMenu } from "./mega-menu";
import { MobileNav } from "./mobile-nav";
import { PredictiveSearch } from "./predictive-search";
import { ThemeToggle } from "./theme-toggle";
import { LanguageToggle } from "./language-toggle";
import { CartDrawer } from "./cart-drawer";
import { useCart } from "@/lib/cart/cart-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { pluralize } from "@/lib/i18n/plural";
import type { CategoryCardContent } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

export function Header({ categories }: { categories: CategoryCardContent[] }) {
  const { itemCount, openCart } = useCart();
  const { language, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 border-b transition-colors duration-300",
          scrolled
            ? "border-border bg-background/85 backdrop-blur-md"
            : "border-transparent bg-background/0",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-surface lg:hidden"
            aria-label={t("header.openMenu")}
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="shrink-0 font-display text-xl tracking-wide sm:text-2xl">
            NO PAINT WRAPS
          </Link>

          <div className="hidden items-center lg:ml-2 lg:flex">
            <MegaMenu categories={categories} />
            <Link
              href="/quote"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              {t("header.quote")}
            </Link>
          </div>

          <div className="ml-auto hidden flex-1 justify-end sm:flex">
            <PredictiveSearch />
          </div>

          <div className="ml-auto flex items-center gap-0.5 sm:ml-4 sm:gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <Link
              href="/account"
              aria-label={t("header.account")}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground-muted hover:bg-surface hover:text-foreground"
            >
              <User className="h-5 w-5" />
            </Link>
            <button
              type="button"
              aria-label={t("header.openCart", {
                count: itemCount,
                itemWord: pluralize(itemCount, language, {
                  en: ["item", "items"],
                  ru: ["товар", "товара", "товаров"],
                }),
              })}
              onClick={openCart}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground-muted hover:bg-surface hover:text-foreground"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute right-0.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-semibold text-neutral-950">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="px-4 pb-3 sm:hidden">
          <PredictiveSearch className="max-w-none" />
        </div>
      </header>

      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} categories={categories} />
      <CartDrawer />
    </>
  );
}
