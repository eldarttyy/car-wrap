"use server";

import { prisma } from "@/lib/prisma";
import { issueToken, sendPasswordResetEmail } from "@/lib/auth/tokens";
import { forgotPasswordSchema } from "@/lib/validation/auth";

export type ForgotPasswordState = { error?: string; sent?: boolean };

export async function forgotPasswordAction(
  _prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: "invalid_input" };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const token = await issueToken(user.email, "PASSWORD_RESET");
    await sendPasswordResetEmail(user.email, token);
  }

  // Always report success, whether or not the email is registered, so this
  // endpoint can't be used to enumerate which emails have accounts.
  return { sent: true };
}
