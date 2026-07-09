"use client";

import Link from "next/link";
import { KeyRound, MapPin, Package, ShoppingCart } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { useCart } from "@/lib/cart/cart-context";
import type { TranslationKey } from "@/lib/i18n/dictionary";

const TILES: { href: string; icon: typeof KeyRound; titleKey: TranslationKey; descKey: TranslationKey }[] = [
  {
    href: "/account/profile",
    icon: KeyRound,
    titleKey: "account.tiles.profile",
    descKey: "account.tiles.profileDesc",
  },
  {
    href: "/account/addresses",
    icon: MapPin,
    titleKey: "account.tiles.addresses",
    descKey: "account.tiles.addressesDesc",
  },
  {
    href: "/account/orders",
    icon: Package,
    titleKey: "account.tiles.orders",
    descKey: "account.tiles.ordersDesc",
  },
];

export function DashboardTiles({ name }: { name: string }) {
  const { t } = useLanguage();
  const { openCart, itemCount } = useCart();

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wide">{t("account.heading")}</h1>
      <p className="mt-1 text-foreground-muted">
        {name ? t("account.greeting", { name }) : t("account.subheading")}
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {TILES.map(({ href, icon: Icon, titleKey, descKey }) => (
          <Link
            key={href}
            href={href}
            className="flex items-start gap-4 rounded-xl border border-border bg-surface-raised p-5 transition-colors hover:bg-surface"
          >
            <Icon className="h-6 w-6 text-accent-500" />
            <div>
              <p className="font-medium">{t(titleKey)}</p>
              <p className="mt-1 text-sm text-foreground-muted">{t(descKey)}</p>
            </div>
          </Link>
        ))}
        <button
          type="button"
          onClick={openCart}
          className="flex items-start gap-4 rounded-xl border border-border bg-surface-raised p-5 text-left transition-colors hover:bg-surface"
        >
          <ShoppingCart className="h-6 w-6 text-accent-500" />
          <div>
            <p className="font-medium">
              {t("account.tiles.cart")}
              {itemCount > 0 ? ` (${itemCount})` : ""}
            </p>
            <p className="mt-1 text-sm text-foreground-muted">{t("account.tiles.cartDesc")}</p>
          </div>
        </button>
      </div>
    </div>
  );
}
