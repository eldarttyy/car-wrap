"use client";

import Image from "next/image";
import Link from "next/link";
import type { Order, OrderEvent, OrderItem } from "@prisma/client";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeColorName } from "@/lib/i18n/localize";
import type { FinishKey } from "@/lib/commerce/types";
import { OrderStatusBadge } from "./order-status-badge";
import { OrderTrackingTimeline } from "./order-tracking-timeline";

type ShippingAddress = {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
};

function isShippingAddress(value: unknown): value is ShippingAddress {
  return Boolean(value && typeof value === "object" && "street" in (value as object));
}

export function OrderDetail({
  order,
}: {
  order: Order & { items: OrderItem[]; events: OrderEvent[] };
}) {
  const { t, language } = useLanguage();
  const address = isShippingAddress(order.shippingAddress) ? order.shippingAddress : null;

  return (
    <div>
      <Link href="/account/orders" className="text-sm text-accent-500 hover:text-accent-600">
        {t("orders.backToOrders")}
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl tracking-wide">
            {t("orders.orderNumber", { id: order.id.slice(-8).toUpperCase() })}
          </h1>
          <p className="text-sm text-foreground-muted">
            {t("orders.placedOn", {
              date: new Date(order.createdAt).toLocaleDateString(
                language === "ru" ? "ru-RU" : "en-US",
                { year: "numeric", month: "long", day: "numeric" },
              ),
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="font-medium">{t("orders.items")}</h2>
          <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4 p-4">
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface">
                  <Image src={item.image} alt="" fill sizes="64px" className="object-contain p-1" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-foreground-muted">
                    {localizeColorName(item.colorName, language)} ·{" "}
                    <span className="capitalize">{t(`finishes.${item.finish as FinishKey}`)}</span> · x
                    {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <h2 className="font-medium">{t("orders.trackingNumber")}</h2>
            {order.trackingNumber ? (
              <p className="mt-2 text-sm">
                {order.trackingUrl ? (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent-500 hover:text-accent-600"
                  >
                    {order.trackingNumber}
                  </a>
                ) : (
                  order.trackingNumber
                )}
              </p>
            ) : (
              <p className="mt-2 text-sm text-foreground-muted">—</p>
            )}
            <div className="mt-4">
              <OrderTrackingTimeline events={order.events} />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-border bg-surface-raised p-5">
            <p className="flex items-center justify-between text-sm">
              <span className="text-foreground-muted">{t("orders.total")}</span>
              <span className="font-medium">{formatPrice(order.total)}</span>
            </p>
          </div>
          {address && (
            <div className="rounded-xl border border-border bg-surface-raised p-5 text-sm">
              <p className="font-medium">{address.fullName}</p>
              <p className="text-foreground-muted">{address.phone}</p>
              <p className="mt-2 text-foreground-muted">
                {address.street}
                <br />
                {address.city}, {address.state} {address.zip}
                <br />
                {address.country}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
