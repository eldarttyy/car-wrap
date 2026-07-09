"use client";

import type { Address } from "@prisma/client";
import {
  deleteAddressAction,
  setDefaultAddressAction,
} from "@/app/account/(dashboard)/addresses/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { useLanguage } from "@/lib/i18n/language-context";

export function AddressCard({ address, onEdit }: { address: Address; onEdit: () => void }) {
  const { t } = useLanguage();

  return (
    <div className="rounded-xl border border-border bg-surface-raised p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium">{address.fullName}</p>
          <p className="text-sm text-foreground-muted">{address.phone}</p>
        </div>
        {address.isDefault && <Badge>{t("addresses.default")}</Badge>}
      </div>
      <p className="mt-3 text-sm text-foreground-muted">
        {address.street}
        <br />
        {address.city}, {address.state} {address.zip}
        <br />
        {address.country}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onEdit}>
          {t("addresses.edit")}
        </Button>
        {!address.isDefault && (
          <form action={setDefaultAddressAction.bind(null, address.id)}>
            <SubmitButton variant="ghost" size="sm">
              {t("addresses.setDefault")}
            </SubmitButton>
          </form>
        )}
        <form action={deleteAddressAction.bind(null, address.id)}>
          <SubmitButton variant="ghost" size="sm" className="text-danger">
            {t("addresses.remove")}
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
