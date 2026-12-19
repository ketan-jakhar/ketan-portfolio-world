"use client";

import { useState } from "react";
import { Coffee, Hand, Zap } from "lucide-react";
import { eventBus } from "@/game/events";
import { useGameStore } from "@/store/useGameStore";

export default function TouchButtons() {
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const [sprinting, setSprinting] = useState(false);

  const canInteract = nearby !== null;
  const isChai = nearby?.zoneId === "contact";

  const setSprintState = (active: boolean) => {
    setSprinting(active);
    eventBus.emit("world:setSprint", active);
  };

  return (
    <div className="no-print mobile-hud-only fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-30 safe-bottom safe-right pointer-events-auto items-end gap-2.5 sm:gap-3 scale-90 sm:scale-100 origin-bottom-right">
      {/* Sprint B Button */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setSprintState(true);
          }}
          onPointerUp={() => setSprintState(false)}
          onPointerCancel={() => setSprintState(false)}
          onPointerLeave={() => setSprintState(false)}
          aria-label="Hold to sprint"
          className={`w-12 h-12 rounded-full border-2 touch-none flex items-center justify-center backdrop-blur-sm transition-all ${
            sprinting
              ? "bg-amber-400 border-white text-slate-950 scale-95 shadow-[0_0_16px_rgba(251,191,36,0.7)]"
              : "bg-slate-950/55 border-amber-300/60 text-amber-200"
          }`}
        >
          <Zap className="w-5 h-5" />
        </button>
        <span className="mt-1 px-1.5 py-0.5 rounded bg-slate-950/65 font-pixel text-[8px] text-slate-100">
          RUN
        </span>
      </div>

      {/* Interact A Button */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            eventBus.emit("world:triggerInteract");
          }}
          aria-label={nearby ? nearby.label : "Interact"}
          className={`w-16 h-16 rounded-full border-2 touch-none flex flex-col items-center justify-center backdrop-blur-sm transition-all ${
            canInteract
              ? "bg-emerald-500/90 border-white text-slate-950 animate-pulse shadow-[0_0_24px_rgba(52,211,153,0.75)] scale-105"
              : "bg-slate-950/45 border-slate-300/40 text-slate-300/60"
          }`}
        >
          {isChai ? (
            <Coffee className="w-6 h-6" />
          ) : (
            <Hand className="w-6 h-6" />
          )}
          <span className="font-pixel text-[9px] leading-none mt-0.5">A</span>
        </button>
        <span className="mt-1 px-1.5 py-0.5 rounded bg-slate-950/65 font-pixel text-[8px] text-slate-100">
          {canInteract ? "OPEN" : "ACT"}
        </span>
      </div>
    </div>
  );
}
