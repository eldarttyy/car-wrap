import type { Language } from "./types";
import type { CategoryCardContent, HeroContent, Testimonial } from "@/lib/cms/types";
import type { Product } from "@/lib/commerce/types";
import type { Review } from "@/lib/reviews/types";
import contentRu from "@/data/translations/content.ru.json";
import productsRu from "@/data/translations/products.ru.json";
import reviewsRu from "@/data/translations/reviews.ru.json";
import colorNamesRu from "@/data/translations/color-names.ru.json";

const PRODUCTS_RU = productsRu as Record<
  string,
  {
    title: string;
    shortDescription: string;
    description: string;
    highlights: string[];
    beforeAfterLabel?: string;
  }
>;
const REVIEWS_RU = reviewsRu as Record<string, { title: string; body: string }>;
const COLOR_NAMES_RU = colorNamesRu as Record<string, string>;
const CATEGORIES_RU = contentRu.categories as Record<string, string>;
const TESTIMONIALS_RU = contentRu.testimonials as Record<string, string>;

export function localizeColorName(colorName: string, language: Language): string {
  if (language !== "ru") return colorName;
  return COLOR_NAMES_RU[colorName] ?? colorName;
}

export function localizeProduct(product: Product, language: Language): Product {
  if (language !== "ru") return product;
  const ru = PRODUCTS_RU[product.id];
  if (!ru) return product;
  return {
    ...product,
    title: ru.title,
    shortDescription: ru.shortDescription,
    description: ru.description,
    highlights: ru.highlights,
    variants: product.variants.map((v) => ({ ...v, colorName: localizeColorName(v.colorName, language) })),
    beforeAfter: product.beforeAfter
      ? { ...product.beforeAfter, label: ru.beforeAfterLabel ?? product.beforeAfter.label }
      : product.beforeAfter,
  };
}

export function localizeReview(review: Review, language: Language): Review {
  if (language !== "ru") return review;
  const ru = REVIEWS_RU[review.id];
  if (!ru) return review;
  return { ...review, title: ru.title, body: ru.body };
}

export function localizeCategory(category: CategoryCardContent, language: Language): CategoryCardContent {
  if (language !== "ru") return category;
  return { ...category, label: CATEGORIES_RU[category.id] ?? category.label };
}

export function localizeTestimonial(testimonial: Testimonial, language: Language): Testimonial {
  if (language !== "ru") return testimonial;
  return { ...testimonial, quote: TESTIMONIALS_RU[testimonial.id] ?? testimonial.quote };
}

export function localizeHero(hero: HeroContent, language: Language): HeroContent {
  if (language !== "ru") return hero;
  const ru = contentRu.hero;
  return {
    ...hero,
    eyebrow: ru.eyebrow,
    headline: ru.headline,
    subheadline: ru.subheadline,
    primaryCta: { ...hero.primaryCta, label: ru.primaryCta },
    secondaryCta: { ...hero.secondaryCta, label: ru.secondaryCta },
  };
}

const TITLE_SUFFIXES: Record<Language, string[]> = {
  en: [" Precut Full Wrap Kit", " Precut Wrap Kit"],
  ru: [" — комплект виниловой плёнки", " — комплект плёнки для корпуса", " — комплект плёнки"],
};

export function shortTitle(title: string, language: Language): string {
  let result = title;
  for (const suffix of TITLE_SUFFIXES[language]) {
    result = result.replace(suffix, "");
  }
  return result;
}
