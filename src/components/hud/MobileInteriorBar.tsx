"use client";

import { useEffect, useState } from "react";
import { ArrowUpDown, RotateCw, Sparkles } from "lucide-react";
import { INTERIORS } from "@/data/interiors";
import { eventBus } from "@/game/events";
import { useGameStore } from "@/store/useGameStore";

export default function MobileInteriorBar() {
  const currentInteriorId = useGameStore((s) => s.currentInteriorId);
  const modal = useGameStore((s) => s.modal);
  const skillsFloorOpen = useGameStore((s) => s.skillsFloorOpen);
  const [floor, setFloor] = useState<1 | 2>(1);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);

  useEffect(() => {
    const sync = () => {
      setIsPortraitMobile(window.innerWidth < 768 && window.innerHeight > window.innerWidth);
    };
    sync();
    window.addEventListener("resize", sync);
    const unsub = eventBus.on("interior:floorChanged", (payload) => {
      if (payload.zoneId === currentInteriorId) {
        setFloor(payload.floor);
      }
    });
    return () => {
      window.removeEventListener("resize", sync);
      unsub();
    };
  }, [currentInteriorId]);

  useEffect(() => {
    setFloor(1);
  }, [currentInteriorId]);

  if (!isPortraitMobile || !currentInteriorId || currentInteriorId === "work" || modal || skillsFloorOpen) return null;

  const bp = INTERIORS[currentInteriorId];
  if (!bp) return null;
  const activeFloor = floor === 2 && bp.upperFloor ? bp.upperFloor : bp;

  return (
    <div className="no-print fixed bottom-[214px] left-2 right-2 z-20 md:hidden">
      <div className="gta-panel px-2.5 py-2 shadow-xl space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100 truncate">
              {activeFloor.title}
            </p>
            <p className="text-[9.5px] text-slate-600 dark:text-slate-400 truncate">
              {activeFloor.subtitle}
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[9px] font-semibold">
            <RotateCw className="w-2.5 h-2.5" />
            Rotate
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {activeFloor.stations.map((st) => {
            const isElevator = st.action.kind === "floor";
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => eventBus.emit("interior:openStation", st.id)}
                className="shrink-0 px-2.5 py-1.5 rounded-lg border text-left flex items-center gap-1.5 active:scale-95 transition cursor-pointer bg-white/90 dark:bg-slate-900/90 border-slate-300/80 dark:border-slate-700 shadow-sm"
              >
                {isElevator ? (
                  <ArrowUpDown className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <Sparkles className="w-3 h-3 shrink-0" style={{ color: st.color }} />
                )}
                <span className="leading-tight">
                  <span className="block text-[10px] font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {st.label}
                  </span>
                  {st.dateLabel && (
                    <span className="block text-[8.5px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {st.dateLabel}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
