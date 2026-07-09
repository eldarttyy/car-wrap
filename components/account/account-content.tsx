"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/language-context";

export function AccountContent() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-4xl tracking-wide">{t("account.heading")}</h1>
      <p className="mt-3 text-foreground-muted">{t("account.comingSoon")}</p>
      <Link href="/" className="mt-6 text-accent-500 hover:text-accent-600">
        {t("account.backToShop")}
      </Link>
    </div>
  );
}
