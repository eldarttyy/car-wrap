"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "./theme-provider";
import { CartProvider } from "@/lib/cart/cart-context";
import { LanguageProvider } from "@/lib/i18n/language-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CartProvider>{children}</CartProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
