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

  // Signup only ever creates a brand-new credentials account. An existing
  // row here — whether it already has a password or was created via
  // Google (password null) — means this email is already claimed, and
  // whoever submitted this form hasn't proven they own it. Letting an
  // unauthenticated submitter attach a password to someone else's
  // Google-linked account would be an account takeover. Users who signed
  // up with Google and want to add a password should use "Forgot
  // password", which proves ownership via an emailed token before
  // touching the account.
  if (existing) {
    return { error: "email_in_use" };
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, mobileNumber, password: passwordHash },
  });
  const token = await issueToken(user.email, "EMAIL_VERIFICATION");
  await sendVerificationEmail(user.email, token);

  const redirectTo = "/account/verify-email?pending=1";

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
