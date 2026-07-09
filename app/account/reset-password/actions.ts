"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { consumeToken } from "@/lib/auth/tokens";
import { resetPasswordSchema } from "@/lib/validation/auth";

export type ResetPasswordState = { error?: string };

export async function resetPasswordAction(
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "invalid_input" };
  }

  const email = await consumeToken(parsed.data.token, "PASSWORD_RESET");
  if (!email) {
    return { error: "invalid_token" };
  }

  // Also covers a Google-only user (password was null) using "forgot
  // password" to opt into credentials auth on their existing account.
  await prisma.user.update({
    where: { email },
    data: { password: await hashPassword(parsed.data.password) },
  });

  redirect("/account/login?reset=1");
}
