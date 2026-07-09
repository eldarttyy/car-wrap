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
import { useSession } from "next-auth/react";
import type { Product, ProductVariant } from "@/lib/commerce/types";
import {
  addToServerCartAction,
  getServerCartAction,
  mergeGuestCartAction,
  removeServerCartItemAction,
  updateServerCartItemAction,
} from "./actions";
import { clearGuestCart, loadGuestCart, saveGuestCart } from "./local-storage";

export interface CartLine {
  key: string;
  product: Pick<Product, "id" | "title" | "baseImage" | "basePrice">;
  variant: Pick<ProductVariant, "id" | "colorName" | "finish">;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  isOpen: boolean;
  itemCount: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function lineKey(productId: string, variantId: string): string {
  return `${productId}::${variantId}`;
}

export function CartProvider({
  children,
  initialLines = [],
}: {
  children: ReactNode;
  initialLines?: CartLine[];
}) {
  const { status } = useSession();
  const [lines, setLines] = useState<CartLine[]>(initialLines);
  const [hydrated, setHydrated] = useState(initialLines.length > 0);
  const [isOpen, setIsOpen] = useState(false);

  // Load the right cart for the current auth state, merging any guest cart
  // (from localStorage) into the server cart the moment a session appears.
  useEffect(() => {
    let cancelled = false;

    async function syncAuthenticated() {
      const guestLines = loadGuestCart();
      if (guestLines.length > 0) {
        const merged = await mergeGuestCartAction(guestLines);
        clearGuestCart();
        if (!cancelled) setLines(merged);
      } else if (!hydrated) {
        const serverLines = await getServerCartAction();
        if (!cancelled) setLines(serverLines);
      }
      if (!cancelled) setHydrated(true);
    }

    if (status === "authenticated") {
      void syncAuthenticated();
    } else if (status === "unauthenticated") {
      setLines(loadGuestCart());
      setHydrated(true);
    }

    return () => {
      cancelled = true;
    };
    // Deliberately only re-runs on auth transitions, not every `hydrated` tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Persist to localStorage as a guest cart only while logged out.
  useEffect(() => {
    if (status === "unauthenticated" && hydrated) {
      saveGuestCart(lines);
    }
  }, [lines, status, hydrated]);

  const addItem = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      const key = lineKey(product.id, variant.id);

      setLines((prev) => {
        const existing = prev.find((line) => line.key === key);
        if (existing) {
          return prev.map((line) =>
            line.key === key ? { ...line, quantity: line.quantity + quantity } : line,
          );
        }
        return [
          ...prev,
          {
            key,
            product: {
              id: product.id,
              title: product.title,
              baseImage: product.baseImage,
              basePrice: product.basePrice,
            },
            variant: { id: variant.id, colorName: variant.colorName, finish: variant.finish },
            quantity,
          },
        ];
      });
      setIsOpen(true);

      if (status === "authenticated") {
        void addToServerCartAction({
          productId: product.id,
          variantId: variant.id,
          title: product.title,
          image: product.baseImage,
          colorName: variant.colorName,
          finish: variant.finish,
          price: product.basePrice,
          quantity,
        }).then(setLines);
      }
    },
    [status],
  );

  const removeItem = useCallback(
    (key: string) => {
      setLines((prev) => prev.filter((line) => line.key !== key));
      if (status === "authenticated") {
        void removeServerCartItemAction(key).then(setLines);
      }
    },
    [status],
  );

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      setLines((prev) =>
        quantity <= 0
          ? prev.filter((line) => line.key !== key)
          : prev.map((line) => (line.key === key ? { ...line, quantity } : line)),
      );
      if (status === "authenticated") {
        void updateServerCartItemAction(key, quantity).then(setLines);
      }
    },
    [status],
  );

  const value = useMemo<CartContextValue>(() => {
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.product.basePrice, 0);
    return {
      lines,
      isOpen,
      itemCount,
      subtotal,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeItem,
      updateQuantity,
    };
  }, [lines, isOpen, addItem, removeItem, updateQuantity]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
