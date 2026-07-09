"use client";

import { useActionState, useEffect } from "react";
import type { Address } from "@prisma/client";
import {
  saveAddressAction,
  type AddressFormState,
} from "@/app/account/(dashboard)/addresses/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { useLanguage } from "@/lib/i18n/language-context";
import { COUNTRIES } from "@/lib/constants/countries";

const initialState: AddressFormState = {};

export function AddressForm({
  address,
  onCancel,
  onSaved,
}: {
  address?: Address;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const [state, formAction] = useActionState(saveAddressAction, initialState);

  useEffect(() => {
    if (state.saved) onSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.saved]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {address && <input type="hidden" name="id" value={address.id} />}

      {state.error && <Alert variant="danger">{t("auth.signup.genericError")}</Alert>}

      <FormField label={t("addresses.fullNameLabel")} htmlFor="fullName">
        <Input id="fullName" name="fullName" defaultValue={address?.fullName} required />
      </FormField>
      <FormField label={t("addresses.phoneLabel")} htmlFor="phone">
        <Input id="phone" name="phone" type="tel" defaultValue={address?.phone} required />
      </FormField>
      <FormField label={t("addresses.streetLabel")} htmlFor="street">
        <Input id="street" name="street" defaultValue={address?.street} required />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label={t("addresses.cityLabel")} htmlFor="city">
          <Input id="city" name="city" defaultValue={address?.city} required />
        </FormField>
        <FormField label={t("addresses.stateLabel")} htmlFor="state">
          <Input id="state" name="state" defaultValue={address?.state} required />
        </FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label={t("addresses.zipLabel")} htmlFor="zip">
          <Input id="zip" name="zip" defaultValue={address?.zip} required />
        </FormField>
        <FormField label={t("addresses.countryLabel")} htmlFor="country">
          <Select id="country" name="country" defaultValue={address?.country ?? "US"} required>
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground-muted">
        <input
          type="checkbox"
          name="isDefault"
          defaultChecked={address?.isDefault}
          className="h-4 w-4 rounded border-border accent-accent-500"
        />
        {t("addresses.setDefault")}
      </label>

      <div className="flex gap-2">
        <SubmitButton>{t("addresses.save")}</SubmitButton>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t("addresses.cancel")}
        </Button>
      </div>
    </form>
  );
}
