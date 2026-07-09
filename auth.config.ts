import type { NextAuthConfig } from "next-auth";

// Edge-safe config used directly by middleware.ts — must not import Prisma or
// bcrypt (or anything else that needs the Node runtime). The full provider
// list (which does need those) lives in auth.ts and extends this config.

const PUBLIC_ACCOUNT_PATHS = [
  "/account/login",
  "/account/signup",
  "/account/forgot-password",
  "/account/reset-password",
  "/account/verify-email",
];

function isPublicAccountPath(pathname: string): boolean {
  return PUBLIC_ACCOUNT_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export default {
  providers: [],
  pages: {
    signIn: "/account/login",
  },
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      if (isPublicAccountPath(pathname)) return true;
      return Boolean(auth?.user);
    },
  },
} satisfies NextAuthConfig;
