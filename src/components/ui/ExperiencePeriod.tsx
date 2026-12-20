"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock3 } from "lucide-react";
import { experienceDuration } from "@/lib/experienceDuration";

export default function ExperiencePeriod({ period, chips = false }: { period: string; chips?: boolean }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    if (!period.endsWith("Present")) return;
    setNow(new Date());
  }, [period]);
  const duration = period.endsWith("Present") && !now ? null : experienceDuration(period, now ?? undefined);
  if (chips) {
    const [from, to] = period.split(" – ");
    const items = [
      { label: "Period", value: [from, to].filter(Boolean).join(" – "), tone: "border-sky-400/40 bg-sky-500/10 text-sky-800 dark:text-sky-300" },
      { label: "Duration", value: duration, tone: "border-emerald-400/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" },
    ];
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {items.filter((item) => item.value).map((item) => (
          <span key={item.label} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${item.tone}`}>
            {item.label === "Duration" ? <Clock3 size={12} aria-hidden /> : <CalendarDays size={12} aria-hidden />}
            <span className="sr-only">{item.label}: </span>
            <span className="font-mono-code">{item.value}</span>
          </span>
        ))}
      </div>
    );
  }
  return <>{period}{duration && <span> · {duration}</span>}</>;
}
