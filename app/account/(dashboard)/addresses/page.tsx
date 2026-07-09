import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AddressList } from "@/components/account/address-list";

export const metadata: Metadata = {
  title: "Addresses",
};

export default async function AddressesPage() {
  const session = await auth();
  if (!session?.user) redirect("/account/login");

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return <AddressList addresses={addresses} />;
}
