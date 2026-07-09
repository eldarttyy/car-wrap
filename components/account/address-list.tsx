"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { Address } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { AddressCard } from "./address-card";
import { AddressForm } from "./address-form";
import { useLanguage } from "@/lib/i18n/language-context";

export function AddressList({ addresses }: { addresses: Address[] }) {
  const { t } = useLanguage();
  const [editingId, setEditingId] = useState<string | "new" | null>(null);

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl tracking-wide">{t("addresses.heading")}</h1>
        {editingId === null && (
          <Button type="button" variant="secondary" size="sm" onClick={() => setEditingId("new")}>
            <Plus className="h-4 w-4" />
            {t("addresses.addNew")}
          </Button>
        )}
      </div>

      {editingId === "new" && (
        <div className="mt-6 rounded-xl border border-border bg-surface-raised p-5">
          <AddressForm onCancel={() => setEditingId(null)} onSaved={() => setEditingId(null)} />
        </div>
      )}

      {addresses.length === 0 && editingId !== "new" && (
        <p className="mt-6 text-foreground-muted">{t("addresses.empty")}</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {addresses.map((address) =>
          editingId === address.id ? (
            <div key={address.id} className="rounded-xl border border-border bg-surface-raised p-5">
              <AddressForm
                address={address}
                onCancel={() => setEditingId(null)}
                onSaved={() => setEditingId(null)}
              />
            </div>
          ) : (
            <AddressCard key={address.id} address={address} onEdit={() => setEditingId(address.id)} />
          ),
        )}
      </div>
    </div>
  );
}
