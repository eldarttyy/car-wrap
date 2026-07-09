import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { consumeToken } from "@/lib/auth/tokens";
import { VerifyEmailStatus, type VerifyEmailStatus as Status } from "@/components/account/verify-email-status";

export const metadata: Metadata = {
  title: "Verify your email",
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; pending?: string }>;
}) {
  const { token, pending } = await searchParams;

  let status: Status = "pending";
  if (token) {
    const email = await consumeToken(token, "EMAIL_VERIFICATION");
    if (email) {
      await prisma.user.update({ where: { email }, data: { emailVerified: new Date() } });
      status = "success";
    } else {
      status = "invalid";
    }
  } else if (!pending) {
    status = "pending";
  }

  return <VerifyEmailStatus status={status} />;
}
