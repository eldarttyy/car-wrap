"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { dictionary, type TranslationKey } from "./dictionary";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import type { Language } from "./types";

const STORAGE_KEY = "wrapline-language";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function resolve(key: string, language: Language): string {
  const parts = key.split(".");
  let node: unknown = dictionary[language];
  for (const part of parts) {
    node = (node as Record<string, unknown> | undefined)?.[part];
  }
  if (typeof node === "string") return node;

  let fallback: unknown = dictionary.en;
  for (const part of parts) {
    fallback = (fallback as Record<string, unknown> | undefined)?.[part];
  }
  return typeof fallback === "string" ? fallback : key;
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : match,
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "ru") setLanguageState(stored);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language, mounted]);

  const setLanguage = useCallback((next: Language) => {
    const apply = () => setLanguageState(next);
    const canAnimate =
      typeof document !== "undefined" &&
      "startViewTransition" in document &&
      !prefersReducedMotion();

    if (canAnimate) {
      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
        () => flushSync(apply),
      );
    } else {
      apply();
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "ru" : "en");
  }, [language, setLanguage]);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      interpolate(resolve(key, language), vars),
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, toggleLanguage, t }),
    [language, setLanguage, toggleLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
