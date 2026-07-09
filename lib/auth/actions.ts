"use server";

import { signIn, signOut } from "@/auth";

export async function signInWithGoogleAction(callbackUrl: string): Promise<void> {
  await signIn("google", { redirectTo: callbackUrl });
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
