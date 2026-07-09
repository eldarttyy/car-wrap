"use client";

import Link from "next/link";
import type { Order, OrderItem } from "@prisma/client";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { OrderStatusBadge } from "./order-status-badge";

export function OrdersList({ orders }: { orders: (Order & { items: OrderItem[] })[] }) {
  const { t, language } = useLanguage();

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wide">{t("orders.heading")}</h1>

      {orders.length === 0 ? (
        <div className="mt-4">
          <p className="text-foreground-muted">{t("orders.empty")}</p>
          <p className="text-sm text-foreground-muted">{t("orders.emptyHint")}</p>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="block rounded-xl border border-border bg-surface-raised p-5 transition-colors hover:bg-surface"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">
                    {t("orders.orderNumber", { id: order.id.slice(-8).toUpperCase() })}
                  </p>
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
              <p className="mt-3 text-sm text-foreground-muted">
                {order.items.length} {t("orders.items").toLowerCase()}
              </p>
              <p className="mt-1 font-medium">{formatPrice(order.total)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
