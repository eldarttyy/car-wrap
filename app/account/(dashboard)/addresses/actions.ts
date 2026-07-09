"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { addressSchema } from "@/lib/validation/address";

export type AddressFormState = { error?: string; saved?: boolean };

async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.id;
}

export async function saveAddressAction(
  _prevState: AddressFormState,
  formData: FormData,
): Promise<AddressFormState> {
  const userId = await requireUserId();

  const parsed = addressSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    street: formData.get("street"),
    city: formData.get("city"),
    state: formData.get("state"),
    zip: formData.get("zip"),
    country: formData.get("country"),
    isDefault: formData.get("isDefault") === "on",
  });
  if (!parsed.success) {
    return { error: "invalid_input" };
  }

  const id = formData.get("id") as string | null;

  await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) {
      await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }

    if (id) {
      const existing = await tx.address.findFirst({ where: { id, userId } });
      if (!existing) throw new Error("Address not found");
      await tx.address.update({ where: { id }, data: parsed.data });
    } else {
      const count = await tx.address.count({ where: { userId } });
      await tx.address.create({
        data: { ...parsed.data, userId, isDefault: parsed.data.isDefault || count === 0 },
      });
    }
  });

  revalidatePath("/account/addresses");
  return { saved: true };
}

export async function deleteAddressAction(id: string): Promise<void> {
  const userId = await requireUserId();
  await prisma.address.deleteMany({ where: { id, userId } });
  revalidatePath("/account/addresses");
}

export async function setDefaultAddressAction(id: string): Promise<void> {
  const userId = await requireUserId();
  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
    prisma.address.updateMany({ where: { id, userId }, data: { isDefault: true } }),
  ]);
  revalidatePath("/account/addresses");
}
