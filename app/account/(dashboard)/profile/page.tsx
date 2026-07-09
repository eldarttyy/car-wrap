import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/account/profile-form";

export const metadata: Metadata = {
  title: "Login & Security",
};

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/account/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { accounts: { where: { provider: "google" }, select: { id: true } } },
  });
  if (!user) redirect("/account/login");

  return (
    <ProfileForm
      name={user.name ?? ""}
      email={user.email}
      mobileNumber={user.mobileNumber ?? ""}
      isGoogleLinked={user.accounts.length > 0}
      emailVerified={Boolean(user.emailVerified)}
    />
  );
}
