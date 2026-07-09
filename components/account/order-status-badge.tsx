"use client";

import type { OrderStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";

const STATUS_STYLES: Record<OrderStatus, string> = {
  PROCESSING: "border-info/30 bg-info/10 text-foreground",
  SHIPPED: "border-accent-500/30 bg-accent-500/10 text-foreground",
  OUT_FOR_DELIVERY: "border-warning/30 bg-warning/10 text-foreground",
  DELIVERED: "border-success/30 bg-success/10 text-foreground",
  CANCELLED: "border-danger/30 bg-danger/10 text-foreground",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useLanguage();
  return <Badge className={cn(STATUS_STYLES[status])}>{t(`orders.status.${status}`)}</Badge>;
}
