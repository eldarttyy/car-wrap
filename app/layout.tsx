import type { Metadata } from "next";
import { Geist, Geist_Mono, Anton } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SkipToContent } from "@/components/layout/skip-to-content";
import { cms } from "@/lib/cms/mock-provider";
import { auth } from "@/auth";
import { getCartWithItems, mapCartItemsToLines } from "@/lib/cart/queries";
import type { CartLine } from "@/lib/cart/cart-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const anton = Anton({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "No PainT Wraps — Professional Vehicle Wrap Installation",
    template: "%s | No PainT Wraps",
  },
  description:
    "Professional vinyl wrap and automotive film installation for cars, trucks, SUVs, and motorcycles. Laser-matched precision, done by our installers.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [content, session] = await Promise.all([cms.getSiteContent(), auth()]);

  let initialCartLines: CartLine[] = [];
  if (session?.user) {
    const cart = await getCartWithItems(session.user.id);
    initialCartLines = cart ? mapCartItemsToLines(cart.items) : [];
  }

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers session={session} initialCartLines={initialCartLines}>
          <SkipToContent />
          <Header categories={content.categoryCards} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
