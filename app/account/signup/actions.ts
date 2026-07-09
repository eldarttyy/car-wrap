"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { issueToken, sendVerificationEmail } from "@/lib/auth/tokens";
import { signupSchema } from "@/lib/validation/auth";

export type SignupState = { error?: string };

export async function signupAction(
  _prevState: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    mobileNumber: formData.get("mobileNumber"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "invalid_input" };
  }

  const { name, email, mobileNumber, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing?.password) {
    return { error: "email_in_use" };
  }

  const passwordHash = await hashPassword(password);

  if (existing) {
    // This email already belongs to a Google-only account (password is
    // null) — attach the password to that same row instead of creating a
    // duplicate user. Google already verified the email, so no
    // verification email is needed here.
    await prisma.user.update({
      where: { id: existing.id },
      data: { password: passwordHash, mobileNumber, name: existing.name ?? name },
    });
  } else {
    const user = await prisma.user.create({
      data: { name, email, mobileNumber, password: passwordHash },
    });
    const token = await issueToken(user.email, "EMAIL_VERIFICATION");
    await sendVerificationEmail(user.email, token);
  }

  const redirectTo = existing ? "/account" : "/account/verify-email?pending=1";

  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "generic_error" };
    }
    throw error;
  }

  return {};
}
