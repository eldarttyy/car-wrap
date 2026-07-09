"use client";

import Link from "next/link";
import { CheckCircle2, MailCheck, XCircle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export type VerifyEmailStatus = "success" | "invalid" | "pending";

export function VerifyEmailStatus({ status }: { status: VerifyEmailStatus }) {
  const { t } = useLanguage();

  const icon =
    status === "success" ? (
      <CheckCircle2 className="h-10 w-10 text-success" />
    ) : status === "invalid" ? (
      <XCircle className="h-10 w-10 text-danger" />
    ) : (
      <MailCheck className="h-10 w-10 text-accent-500" />
    );

  const heading =
    status === "pending" ? t("auth.verifyEmail.pendingHeading") : t("auth.verifyEmail.heading");

  const message =
    status === "success"
      ? t("auth.verifyEmail.success")
      : status === "invalid"
        ? t("auth.verifyEmail.invalidToken")
        : t("auth.verifyEmail.pendingMessage");

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      {icon}
      <h1 className="font-display text-3xl tracking-wide">{heading}</h1>
      <p className="text-foreground-muted">{message}</p>
      {status !== "invalid" && (
        <Link href="/account" className="mt-2 text-accent-500 hover:text-accent-600">
          {t("auth.verifyEmail.goToAccount")}
        </Link>
      )}
    </div>
  );
}
