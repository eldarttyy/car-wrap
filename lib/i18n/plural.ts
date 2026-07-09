import type { Language } from "./types";

interface PluralForms {
  en: [singular: string, plural: string];
  ru: [one: string, few: string, many: string];
}

export function pluralize(count: number, language: Language, forms: PluralForms): string {
  if (language === "ru") {
    const [one, few, many] = forms.ru;
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod100 >= 11 && mod100 <= 14) return many;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
  }
  const [singular, plural] = forms.en;
  return count === 1 ? singular : plural;
}
