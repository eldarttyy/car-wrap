import type { CartItem } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { FinishKey } from "@/lib/commerce/types";
import type { CartLine } from "./cart-context";

export async function getOrCreateCart(userId: string) {
  const existing = await prisma.cart.findUnique({ where: { userId }, include: { items: true } });
  if (existing) return existing;
  return prisma.cart.create({ data: { userId }, include: { items: true } });
}

export function getCartWithItems(userId: string) {
  return prisma.cart.findUnique({ where: { userId }, include: { items: true } });
}

export function mapCartItemsToLines(items: CartItem[]): CartLine[] {
  return items.map((item) => ({
    key: `${item.productId}::${item.variantId}`,
    product: {
      id: item.productId,
      title: item.title,
      baseImage: item.image,
      basePrice: item.price,
    },
    variant: { id: item.variantId, colorName: item.colorName, finish: item.finish as FinishKey },
    quantity: item.quantity,
  }));
}
