"use client";

import { useActionState } from "react";
import {
  updateProfileAction,
  type ProfileState,
} from "@/app/account/(dashboard)/profile/actions";
import { Alert } from "@/components/ui/alert";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { useLanguage } from "@/lib/i18n/language-context";

const initialState: ProfileState = {};

export function ProfileForm({
  name,
  email,
  mobileNumber,
  isGoogleLinked,
  emailVerified,
}: {
  name: string;
  email: string;
  mobileNumber: string;
  isGoogleLinked: boolean;
  emailVerified: boolean;
}) {
  const { t } = useLanguage();
  const [state, formAction] = useActionState(updateProfileAction, initialState);

  return (
    <div className="max-w-lg">
      <h1 className="font-display text-3xl tracking-wide">{t("profile.heading")}</h1>

      {!emailVerified && (
        <Alert variant="warning" className="mt-4">
          {t("profile.unverifiedBanner")}
        </Alert>
      )}
      {state.saved && (
        <Alert variant="success" className="mt-4">
          {state.emailChanged ? t("profile.emailChanged") : t("profile.saved")}
        </Alert>
      )}
      {state.error === "email_in_use" && (
        <Alert variant="danger" className="mt-4">
          {t("auth.signup.emailInUse")}
        </Alert>
      )}
      {state.error && state.error !== "email_in_use" && (
        <Alert variant="danger" className="mt-4">
          {t("auth.signup.genericError")}
        </Alert>
      )}

      <form action={formAction} className="mt-6 flex flex-col gap-4">
        <FormField label={t("profile.nameLabel")} htmlFor="name">
          <Input id="name" name="name" defaultValue={name} required size="lg" />
        </FormField>
        <FormField
          label={t("profile.emailLabel")}
          htmlFor="email"
          hint={isGoogleLinked ? t("profile.emailGoogleHint") : undefined}
        >
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={email}
            disabled={isGoogleLinked}
            required
            size="lg"
          />
        </FormField>
        <FormField label={t("profile.mobileLabel")} htmlFor="mobileNumber">
          <Input
            id="mobileNumber"
            name="mobileNumber"
            type="tel"
            defaultValue={mobileNumber}
            required
            size="lg"
          />
        </FormField>
        <div>
          <SubmitButton size="lg">{t("profile.save")}</SubmitButton>
        </div>
      </form>
    </div>
  );
}
