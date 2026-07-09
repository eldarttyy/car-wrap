"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { issueToken, sendVerificationEmail } from "@/lib/auth/tokens";
import { profileSchema } from "@/lib/validation/profile";

export type ProfileState = { error?: string; saved?: boolean; emailChanged?: boolean };

export async function updateProfileAction(
  _prevState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "unauthorized" };
  }

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    mobileNumber: formData.get("mobileNumber"),
    email: formData.get("email") || undefined,
  });
  if (!parsed.success) {
    return { error: "invalid_input" };
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return { error: "unauthorized" };
  }

  const emailChanged = Boolean(parsed.data.email) && parsed.data.email !== user.email;

  if (emailChanged) {
    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email! } });
    if (existing && existing.id !== user.id) {
      return { error: "email_in_use" };
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      mobileNumber: parsed.data.mobileNumber,
      ...(emailChanged ? { email: parsed.data.email, emailVerified: null } : {}),
    },
  });

  if (emailChanged) {
    const token = await issueToken(parsed.data.email!, "EMAIL_VERIFICATION");
    await sendVerificationEmail(parsed.data.email!, token);
  }

  revalidatePath("/account/profile");
  return { saved: true, emailChanged };
}
