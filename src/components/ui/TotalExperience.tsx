"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { EXPERIENCE } from "@/data/portfolio";
import { totalExperienceDuration } from "@/lib/experienceDuration";

export default function TotalExperience() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const refresh = () => setNow(new Date());
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const duration = now ? totalExperienceDuration(Object.values(EXPERIENCE).map(role => role.period), now) : null;
  if (!duration) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
      <Clock3 size={13} aria-hidden />
      Total experience · {duration}
    </span>
  );
}
