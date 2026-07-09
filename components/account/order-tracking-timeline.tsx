"use client";

import type { OrderEvent } from "@prisma/client";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";

export function OrderTrackingTimeline({ events }: { events: OrderEvent[] }) {
  const { language } = useLanguage();

  return (
    <ol className="flex flex-col">
      {events.map((event, index) => {
        const isLast = index === events.length - 1;
        return (
          <li key={event.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <CheckCircle2 className={cn("h-5 w-5 shrink-0", isLast ? "text-accent-500" : "text-success")} />
              {!isLast && <span className="w-px flex-1 bg-border" />}
            </div>
            <div className="pb-5">
              <p className="font-medium">{event.label}</p>
              {event.location && <p className="text-sm text-foreground-muted">{event.location}</p>}
              <p className="text-sm text-foreground-muted">
                {new Date(event.occurredAt).toLocaleString(language === "ru" ? "ru-RU" : "en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
