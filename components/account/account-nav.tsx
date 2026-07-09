"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, LogOut, MapPin, Package, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { signOutAction } from "@/lib/auth/actions";
import type { TranslationKey } from "@/lib/i18n/dictionary";

const LINKS: { href: string; key: TranslationKey; icon: typeof User; exact?: boolean }[] = [
  { href: "/account", key: "account.nav.dashboard", icon: LayoutGrid, exact: true },
  { href: "/account/profile", key: "account.nav.profile", icon: User },
  { href: "/account/addresses", key: "account.nav.addresses", icon: MapPin },
  { href: "/account/orders", key: "account.nav.orders", icon: Package },
];

export function AccountNav() {
  const { t } = useLanguage();
  const pathname = usePathname();

  return (
    <nav className="flex flex-row gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {LINKS.map(({ href, key, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-surface-raised text-foreground"
                : "text-foreground-muted hover:bg-surface",
            )}
          >
            <Icon className="h-4 w-4" />
            {t(key)}
          </Link>
        );
      })}
      <form action={signOutAction} className="shrink-0 md:mt-2">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium whitespace-nowrap text-foreground-muted hover:bg-surface"
        >
          <LogOut className="h-4 w-4" />
          {t("account.signOut")}
        </button>
      </form>
    </nav>
  );
}
