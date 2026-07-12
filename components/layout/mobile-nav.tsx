"use client";

import Link from "next/link";
import { Drawer } from "@/components/ui/drawer";
import { useLanguage } from "@/lib/i18n/language-context";

export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useLanguage();

  return (
    <Drawer open={open} onClose={onClose} title={t("header.openMenu")} side="left">
      <nav aria-label={t("mobileNav.mobileCategories")} className="p-3">
        <ul>
          <li>
            <Link
              href="/quote"
              onClick={onClose}
              className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-surface"
            >
              {t("header.quote")}
            </Link>
          </li>
        </ul>
      </nav>
    </Drawer>
  );
}
