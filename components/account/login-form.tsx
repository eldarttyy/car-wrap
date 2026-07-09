"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/account/login/actions";
import { Alert } from "@/components/ui/alert";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { GoogleSignInButton } from "@/components/account/google-signin-button";
import { useLanguage } from "@/lib/i18n/language-context";

const initialState: LoginState = {};

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const { t } = useLanguage();
  const [state, formAction] = useActionState(loginAction, initialState);

  const errorMessage =
    state.error === "invalid_credentials"
      ? t("auth.login.invalidCredentials")
      : state.error
        ? t("auth.signup.genericError")
        : undefined;

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl tracking-wide">{t("auth.login.heading")}</h1>
        <p className="mt-1 text-foreground-muted">{t("auth.login.subheading")}</p>
      </div>

      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <FormField label={t("auth.login.emailLabel")} htmlFor="email">
          <Input id="email" name="email" type="email" required autoComplete="email" size="lg" />
        </FormField>
        <FormField label={t("auth.login.passwordLabel")} htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            size="lg"
          />
        </FormField>
        <div className="flex justify-end">
          <Link href="/account/forgot-password" className="text-sm text-accent-500 hover:text-accent-600">
            {t("auth.login.forgotPassword")}
          </Link>
        </div>
        <SubmitButton size="lg" className="w-full">
          {t("auth.login.submit")}
        </SubmitButton>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-foreground-muted">
        <span className="h-px flex-1 bg-border" />
        {t("auth.login.orDivider")}
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleSignInButton callbackUrl={callbackUrl} label={t("auth.login.googleButton")} />

      <p className="text-center text-sm text-foreground-muted">
        {t("auth.login.noAccount")}{" "}
        <Link href="/account/signup" className="text-accent-500 hover:text-accent-600">
          {t("auth.login.createAccount")}
        </Link>
      </p>
    </div>
  );
}
