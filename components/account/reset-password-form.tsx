"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  resetPasswordAction,
  type ResetPasswordState,
} from "@/app/account/reset-password/actions";
import { Alert } from "@/components/ui/alert";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { useLanguage } from "@/lib/i18n/language-context";

const initialState: ResetPasswordState = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const { t } = useLanguage();
  const [state, formAction] = useActionState(resetPasswordAction, initialState);

  if (!token) {
    return (
      <div className="mx-auto flex w-full max-w-sm flex-col gap-4 text-center">
        <Alert variant="danger">{t("auth.resetPassword.invalidToken")}</Alert>
        <Link href="/account/forgot-password" className="text-accent-500 hover:text-accent-600">
          {t("auth.resetPassword.requestNewLink")}
        </Link>
      </div>
    );
  }

  if (state.error === "invalid_token") {
    return (
      <div className="mx-auto flex w-full max-w-sm flex-col gap-4 text-center">
        <Alert variant="danger">{t("auth.resetPassword.invalidToken")}</Alert>
        <Link href="/account/forgot-password" className="text-accent-500 hover:text-accent-600">
          {t("auth.resetPassword.requestNewLink")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl tracking-wide">{t("auth.resetPassword.heading")}</h1>
        <p className="mt-1 text-foreground-muted">{t("auth.resetPassword.subheading")}</p>
      </div>

      {state.error && state.error !== "invalid_token" && (
        <Alert variant="danger">{t("auth.signup.genericError")}</Alert>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="token" value={token} />
        <FormField label={t("auth.resetPassword.passwordLabel")} htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            size="lg"
          />
        </FormField>
        <SubmitButton size="lg" className="w-full">
          {t("auth.resetPassword.submit")}
        </SubmitButton>
      </form>
    </div>
  );
}
