"use client";

import { useEffect } from "react";
import { ZONE_MAP } from "@/data/portfolio";
import { useGameStore } from "@/store/useGameStore";

export default function ZoneBanner() {
  const zoneBanner = useGameStore((s) => s.zoneBanner);
  const clearZoneBanner = useGameStore((s) => s.clearZoneBanner);

  useEffect(() => {
    if (!zoneBanner) return;
    const t = window.setTimeout(() => clearZoneBanner(), 2800);
    return () => window.clearTimeout(t);
  }, [zoneBanner, clearZoneBanner]);

  if (!zoneBanner) return null;
  const zone = ZONE_MAP[zoneBanner.zoneId];

  return (
    <div
      key={zoneBanner.key}
      className="no-print fixed top-20 md:top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none animate-banner-slide px-4 text-center max-w-[90vw]"
    >
      <div className="inline-flex flex-col items-center">
        <span
          className="font-pixel text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-sm text-slate-950 font-bold mb-1 shadow"
          style={{ backgroundColor: zone.accent }}
        >
          {zone.headlineMetric ?? zone.shortName}
        </span>
        <h2 className="font-pixel text-sm md:text-lg text-white gta-banner-shadow whitespace-nowrap">
          {zone.title}
        </h2>
        <p className="text-[10px] md:text-xs text-amber-50 gta-banner-shadow mt-0.5 max-w-md">
          {zone.toastLine}
        </p>
      </div>
    </div>
  );
}
