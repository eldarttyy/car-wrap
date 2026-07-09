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
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            className="rounded-full p-2 hover:bg-surface lg:hidden"
            aria-label={t("header.openMenu")}
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="font-display text-2xl tracking-wide">
            WRAPLINE
          </Link>

          <div className="ml-2">
            <MegaMenu categories={categories} />
          </div>

          <div className="ml-auto hidden flex-1 justify-end sm:flex">
            <PredictiveSearch />
          </div>

          <div className="ml-auto flex items-center gap-1 sm:ml-4">
            <LanguageToggle />
            <ThemeToggle />
            <Link
              href="/account"
              aria-label={t("header.account")}
              className="rounded-full p-2 text-foreground-muted hover:bg-surface hover:text-foreground"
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
              className="relative rounded-full p-2 text-foreground-muted hover:bg-surface hover:text-foreground"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-semibold text-neutral-950">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="px-4 pb-3 sm:hidden">
          <PredictiveSearch />
        </div>
      </header>

      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} categories={categories} />
      <CartDrawer />
    </>
  );
}
