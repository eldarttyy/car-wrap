"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  forgotPasswordAction,
  type ForgotPasswordState,
} from "@/app/account/forgot-password/actions";
import { Alert } from "@/components/ui/alert";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { useLanguage } from "@/lib/i18n/language-context";

const initialState: ForgotPasswordState = {};

export function ForgotPasswordForm() {
  const { t } = useLanguage();
  const [state, formAction] = useActionState(forgotPasswordAction, initialState);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl tracking-wide">{t("auth.forgotPassword.heading")}</h1>
        <p className="mt-1 text-foreground-muted">{t("auth.forgotPassword.subheading")}</p>
      </div>

      {state.sent ? (
        <Alert variant="success">{t("auth.forgotPassword.sentMessage")}</Alert>
      ) : (
        <form action={formAction} className="flex flex-col gap-4">
          {state.error && <Alert variant="danger">{t("auth.signup.genericError")}</Alert>}
          <FormField label={t("auth.forgotPassword.emailLabel")} htmlFor="email">
            <Input id="email" name="email" type="email" required autoComplete="email" size="lg" />
          </FormField>
          <SubmitButton size="lg" className="w-full">
            {t("auth.forgotPassword.submit")}
          </SubmitButton>
        </form>
      )}

      <p className="text-center text-sm text-foreground-muted">
        <Link href="/account/login" className="text-accent-500 hover:text-accent-600">
          {t("auth.forgotPassword.backToLogin")}
        </Link>
      </p>
    </div>
  );
}
