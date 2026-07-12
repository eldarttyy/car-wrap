"use client";

import Link from "next/link";
import { Drawer } from "@/components/ui/drawer";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeCategory } from "@/lib/i18n/localize";
import type { CategoryCardContent } from "@/lib/cms/types";

export function MobileNav({
  open,
  onClose,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  categories: CategoryCardContent[];
}) {
  const { language, t } = useLanguage();
  const localizedCategories = categories.map((c) => localizeCategory(c, language));

  return (
    <Drawer open={open} onClose={onClose} title={t("mobileNav.shopByCategory")} side="left">
      <nav aria-label={t("mobileNav.mobileCategories")} className="p-3">
        <ul>
          {localizedCategories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/?category=${category.category}#catalog`}
                onClick={onClose}
                className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-surface"
              >
                {category.label}
              </Link>
            </li>
          ))}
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
