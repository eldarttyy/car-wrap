"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateCart, mapCartItemsToLines } from "./queries";
import type { CartLine } from "./cart-context";

// The cart drawer is reachable from any page (e.g. /product/[slug]), which is
// outside the /account/:path* middleware matcher, so every mutation here
// re-checks the session itself rather than relying on route protection.
async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.id;
}

type ServerCartItem = {
  productId: string;
  variantId: string;
  title: string;
  image: string;
  colorName: string;
  finish: string;
  price: number;
  quantity: number;
};

export async function getServerCartAction(): Promise<CartLine[]> {
  const userId = await requireUserId();
  const cart = await getOrCreateCart(userId);
  return mapCartItemsToLines(cart.items);
}

export async function addToServerCartAction(item: ServerCartItem): Promise<CartLine[]> {
  const userId = await requireUserId();
  const cart = await getOrCreateCart(userId);

  await prisma.cartItem.upsert({
    where: {
      cartId_productId_variantId: {
        cartId: cart.id,
        productId: item.productId,
        variantId: item.variantId,
      },
    },
    update: { quantity: { increment: item.quantity } },
    create: { cartId: cart.id, ...item },
  });

  const updated = await getOrCreateCart(userId);
  return mapCartItemsToLines(updated.items);
}

export async function removeServerCartItemAction(key: string): Promise<CartLine[]> {
  const userId = await requireUserId();
  const [productId, variantId] = key.split("::");
  const cart = await getOrCreateCart(userId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId, variantId } });
  const updated = await getOrCreateCart(userId);
  return mapCartItemsToLines(updated.items);
}

export async function updateServerCartItemAction(key: string, quantity: number): Promise<CartLine[]> {
  const userId = await requireUserId();
  const [productId, variantId] = key.split("::");
  const cart = await getOrCreateCart(userId);

  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId, variantId } });
  } else {
    await prisma.cartItem.updateMany({
      where: { cartId: cart.id, productId, variantId },
      data: { quantity },
    });
  }

  const updated = await getOrCreateCart(userId);
  return mapCartItemsToLines(updated.items);
}

export async function mergeGuestCartAction(guestLines: CartLine[]): Promise<CartLine[]> {
  const userId = await requireUserId();
  const cart = await getOrCreateCart(userId);

  for (const line of guestLines) {
    await prisma.cartItem.upsert({
      where: {
        cartId_productId_variantId: {
          cartId: cart.id,
          productId: line.product.id,
          variantId: line.variant.id,
        },
      },
      update: { quantity: { increment: line.quantity } },
      create: {
        cartId: cart.id,
        productId: line.product.id,
        variantId: line.variant.id,
        title: line.product.title,
        image: line.product.baseImage,
        colorName: line.variant.colorName,
        finish: line.variant.finish,
        price: line.product.basePrice,
        quantity: line.quantity,
      },
    });
  }

  const updated = await getOrCreateCart(userId);
  return mapCartItemsToLines(updated.items);
}
