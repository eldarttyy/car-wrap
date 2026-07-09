"use client";

import type { ReactNode } from "react";
import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "./theme-provider";
import { CartProvider, type CartLine } from "@/lib/cart/cart-context";
import { LanguageProvider } from "@/lib/i18n/language-context";

export function Providers({
  children,
  session,
  initialCartLines,
}: {
  children: ReactNode;
  session: Session | null;
  initialCartLines: CartLine[];
}) {
  return (
    <SessionProvider session={session}>
      <ThemeProvider>
        <LanguageProvider>
          <CartProvider initialLines={initialCartLines}>{children}</CartProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
