"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Coffee, Sparkles } from "lucide-react";
import { eventBus } from "@/game/events";
import { formatActionPrompt, isCompactOrTouch } from "@/lib/input";
import { useGameStore } from "@/store/useGameStore";

export default function InteractPrompt() {
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const modal = useGameStore((s) => s.modal);
  const bugsSquashed = useGameStore((s) => s.bugsSquashed);
  const bugsTotal = useGameStore((s) => s.bugsTotal);
  const activeZoneId = useGameStore((s) => s.activeZoneId);
  const currentInteriorId = useGameStore((s) => s.currentInteriorId);
  const exitInterior = useGameStore((s) => s.exitInterior);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const sync = () => setIsTouch(isCompactOrTouch());
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  return (
    <div className="no-print fixed bottom-40 [@media(max-height:540px)]:bottom-3 md:bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-1.5 sm:gap-2 px-3 max-w-[92vw]">
      {currentInteriorId && !modal && (
        <button
          type="button"
          onClick={exitInterior}
          className="pointer-events-auto gta-panel-sm px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-pixel text-emerald-700 dark:text-emerald-300 border-emerald-500/60 cursor-pointer hover:brightness-110 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {isTouch ? "EXIT TO CITY" : "EXIT TO CITY (BACKSPACE)"}
        </button>
      )}

      {activeZoneId === "work" && !currentInteriorId && bugsSquashed < bugsTotal && !modal && (
        <div className="gta-panel-sm px-2.5 py-1 text-[10px] font-pixel text-pink-600 dark:text-pink-300">
          JIRA BUGS: {bugsSquashed}/{bugsTotal} — WALK INTO THEM!
        </div>
      )}

      {nearby && !modal && (
        <button
          type="button"
          onClick={() => eventBus.emit("world:triggerInteract")}
          className="pointer-events-auto animate-float-slow gta-panel px-3.5 py-2 flex items-center gap-2 text-xs cursor-pointer hover:brightness-105 transition"
        >
          <span className="font-pixel text-[9px] px-1.5 py-0.5 rounded bg-emerald-500 text-white font-bold">
            {isTouch ? "TAP" : "E"}
          </span>
          {nearby.zoneId === "contact" ? (
            <Coffee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
          )}
          <span className="font-medium whitespace-nowrap">
            {formatActionPrompt(nearby.label, isTouch)}
          </span>
        </button>
      )}

      {!isTouch && (
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full gta-panel-sm text-[10px]">
          <span><kbd className="font-mono-code text-amber-700 dark:text-amber-300 font-semibold">WASD/Arrows</kbd> Move</span>
          <span className="opacity-40">·</span>
          <span><kbd className="font-mono-code text-amber-700 dark:text-amber-300 font-semibold">Shift</kbd> Sprint</span>
          <span className="opacity-40">·</span>
          <span><kbd className="font-mono-code text-amber-700 dark:text-amber-300 font-semibold">E</kbd>/Click Interact</span>
          <span className="opacity-40">·</span>
          <span><kbd className="font-mono-code text-amber-700 dark:text-amber-300 font-semibold">M</kbd> Map</span>
          <span className="opacity-40">·</span>
          <span><kbd className="font-mono-code text-amber-700 dark:text-amber-300 font-semibold">C</kbd> CV</span>
        </div>
      )}
    </div>
  );
}
