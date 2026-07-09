"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FilterPills, type PillOption } from "@/components/ui/filter-pills";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeCategory } from "@/lib/i18n/localize";
import type { CategoryCardContent } from "@/lib/cms/types";

export function CategoryGrid({ categories: rawCategories }: { categories: CategoryCardContent[] }) {
  const { language, t } = useLanguage();
  const categories = rawCategories.map((c) => localizeCategory(c, language));
  const [filter, setFilter] = useState("all");
  const options: PillOption[] = [
    { value: "all", label: t("categoryGrid.showAll") },
    ...categories.map((c) => ({ value: c.category, label: c.label })),
  ];
  const visible = filter === "all" ? categories : categories.filter((c) => c.category === filter);

  return (
    <section aria-labelledby="category-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id="category-heading" className="font-display text-4xl tracking-wide sm:text-5xl">
          {t("categoryGrid.heading")}
        </h2>
      </div>

      <FilterPills options={options} value={filter} onChange={setFilter} layoutId="category-pills" className="mb-8" />

      <motion.div layout className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visible.map((category) => (
            <motion.div
              key={category.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                href={`/?category=${category.category}#catalog`}
                className="group relative block aspect-square overflow-hidden rounded-2xl bg-surface"
              >
                <span className="absolute inset-0">
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-contain"
                  />
                </span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <span className="font-display text-lg tracking-wide text-white">{category.label}</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
