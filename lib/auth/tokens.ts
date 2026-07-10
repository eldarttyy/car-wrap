import crypto from "crypto";
import { VerificationTokenType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const TOKEN_TTL_MS = 1000 * 60 * 60; // 1 hour

export async function issueToken(email: string, type: VerificationTokenType): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + TOKEN_TTL_MS);
  await prisma.verificationToken.deleteMany({ where: { identifier: email, type } });
  await prisma.verificationToken.create({ data: { identifier: email, token, type, expires } });
  return token;
}

/** Returns the email the token was issued for, or null if invalid/expired. Single-use — deletes the token. */
export async function consumeToken(
  token: string,
  type: VerificationTokenType,
): Promise<string | null> {
  const record = await prisma.verificationToken.findUnique({ where: { token } });
  if (!record || record.type !== type) return null;
  await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
  if (record.expires < new Date()) return null;
  return record.identifier;
}

function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

// Dev stub: no real email provider is configured, so verification/reset
// links are printed to the server terminal instead of being emailed.
export async function sendVerificationEmail(_email: string, token: string): Promise<void> {
  if (process.env.NODE_ENV !== "production") {
    const url = `${siteUrl()}/account/verify-email?token=${token}`;
    console.log(`[dev email] Verify email: ${url}`);
  }
}

export async function sendPasswordResetEmail(_email: string, token: string): Promise<void> {
  if (process.env.NODE_ENV !== "production") {
    const url = `${siteUrl()}/account/reset-password?token=${token}`;
    console.log(`[dev email] Reset password: ${url}`);
  }
}
