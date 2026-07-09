"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signupAction, type SignupState } from "@/app/account/signup/actions";
import { Alert } from "@/components/ui/alert";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { GoogleSignInButton } from "@/components/account/google-signin-button";
import { useLanguage } from "@/lib/i18n/language-context";

const initialState: SignupState = {};

export function SignupForm() {
  const { t } = useLanguage();
  const [state, formAction] = useActionState(signupAction, initialState);

  const errorMessage =
    state.error === "email_in_use"
      ? t("auth.signup.emailInUse")
      : state.error
        ? t("auth.signup.genericError")
        : undefined;

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl tracking-wide">{t("auth.signup.heading")}</h1>
        <p className="mt-1 text-foreground-muted">{t("auth.signup.subheading")}</p>
      </div>

      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

      <form action={formAction} className="flex flex-col gap-4">
        <FormField label={t("auth.signup.nameLabel")} htmlFor="name">
          <Input id="name" name="name" type="text" required autoComplete="name" size="lg" />
        </FormField>
        <FormField label={t("auth.signup.emailLabel")} htmlFor="email">
          <Input id="email" name="email" type="email" required autoComplete="email" size="lg" />
        </FormField>
        <FormField label={t("auth.signup.mobileLabel")} htmlFor="mobileNumber">
          <Input
            id="mobileNumber"
            name="mobileNumber"
            type="tel"
            required
            autoComplete="tel"
            size="lg"
          />
        </FormField>
        <FormField
          label={t("auth.signup.passwordLabel")}
          htmlFor="password"
          hint={t("auth.signup.passwordHint")}
        >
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
          {t("auth.signup.submit")}
        </SubmitButton>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-foreground-muted">
        <span className="h-px flex-1 bg-border" />
        {t("auth.login.orDivider")}
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleSignInButton callbackUrl="/account" label={t("auth.login.googleButton")} />

      <p className="text-center text-sm text-foreground-muted">
        {t("auth.signup.haveAccount")}{" "}
        <Link href="/account/login" className="text-accent-500 hover:text-accent-600">
          {t("auth.signup.signIn")}
        </Link>
      </p>
    </div>
  );
}
