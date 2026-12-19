"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Navigation,
  X,
} from "lucide-react";
import { EXPLORABLE_ZONE_IDS, type ZoneId } from "@/data/portfolio";
import { isCompactOrTouch } from "@/lib/input";
import { useGameStore } from "@/store/useGameStore";

const GUIDE_STOPS: {
  id: ZoneId;
  label: string;
  tip: string;
  accent: string;
}[] = [
  { id: "work", label: "Work", tip: "Reception, all 5 companies & elevator", accent: "#a78bfa" },
  { id: "skills", label: "Skills", tip: "Languages, cloud & tools", accent: "#38bdf8" },
  { id: "projects", label: "Projects", tip: "Selected builds", accent: "#f472b6" },
  { id: "arcade", label: "Arcade", tip: "5 playable browser games", accent: "#ec4899" },
  { id: "education", label: "Education", tip: "LNMIIT & early work", accent: "#ef4444" },
  { id: "hub", label: "About me", tip: "Bio, CV & quick facts", accent: "#0ea5e9" },
  { id: "hobbies", label: "Hobbies", tip: "Travel, chai & trivia", accent: "#fb923c" },
  { id: "contact", label: "Contact", tip: "Consulting & freelance form", accent: "#10b981" },
];

export default function InteractiveGuide() {
  const [minimized, setMinimized] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [isTouch, setIsTouch] = useState(false);
  const activeZoneId = useGameStore((s) => s.activeZoneId);
  const currentInteriorId = useGameStore((s) => s.currentInteriorId);
  const discoveredZones = useGameStore((s) => s.discoveredZones);
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const modal = useGameStore((s) => s.modal);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const enterBuilding = useGameStore((s) => s.enterBuilding);

  useEffect(() => {
    const sync = () => setIsTouch(isCompactOrTouch());
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  // Keep stepper synced when user walks or teleports to a building
  useEffect(() => {
    const target = currentInteriorId ?? activeZoneId;
    if (!target) return;
    const found = GUIDE_STOPS.findIndex((s) => s.id === target);
    if (found >= 0) setStepIdx(found);
  }, [activeZoneId, currentInteriorId]);

  const totalStops = EXPLORABLE_ZONE_IDS.length;
  const visitedCount = discoveredZones.length;
  const currentStop = GUIDE_STOPS[stepIdx] ?? GUIDE_STOPS[0];
  const isAtStop = activeZoneId === currentStop.id && !currentInteriorId;
  const isVisited = discoveredZones.includes(currentStop.id);

  const liveHint = useMemo(() => {
    if (currentInteriorId) {
      return isTouch ? "Tap stations or elevator" : "E at stations · Elevator for F2";
    }
    if (nearby?.kind === "zone") {
      return isTouch ? "Tap Enter to go inside" : "Press E to go inside";
    }
    if (nearby?.kind === "npc") {
      return isTouch ? "Tap Talk to chat" : "Press E to chat";
    }
    return currentStop.tip;
  }, [currentInteriorId, currentStop.tip, isTouch, nearby]);

  if (modal) return null;

  const stepBy = (delta: number) => {
    const next = (stepIdx + delta + GUIDE_STOPS.length) % GUIDE_STOPS.length;
    setStepIdx(next);
    teleportTo(GUIDE_STOPS[next].id, false);
  };

  const handlePrimary = () => {
    if (isAtStop || (nearby?.kind === "zone" && nearby.zoneId === currentStop.id)) {
      enterBuilding(currentStop.id);
    } else {
      teleportTo(currentStop.id, false);
    }
  };

  if (minimized) {
    return (
      <div className="no-print fixed top-16 right-2 sm:top-auto sm:bottom-4 sm:right-4 z-20 safe-right">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label="Show on-screen guide"
          className="gta-panel-sm px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-900 dark:text-slate-100 cursor-pointer hover:brightness-105 active:scale-95 transition shadow-lg"
        >
          <Compass className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span>Guide</span>
          <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[8.5px] leading-none font-bold">
            {visitedCount}/{totalStops}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="no-print fixed top-[82px] right-2 sm:top-auto sm:bottom-4 sm:right-4 z-20 safe-right pointer-events-none flex flex-col items-end gap-1.5">
      {/* Slim Navigable On-Screen Stepper Bar (not a dropdown menu!) */}
      <div className="pointer-events-auto gta-panel animate-panel-in px-2.5 py-2 flex flex-col gap-1.5 shadow-xl max-w-[calc(100vw-16px)] w-[248px] sm:w-[292px]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous stop"
            className="w-7 h-7 rounded-md bg-white/60 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-100 cursor-pointer shrink-0 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handlePrimary}
            className="flex-1 min-w-0 px-2 py-1 rounded-md bg-white/55 dark:bg-slate-800/75 border border-slate-300/60 dark:border-slate-700 hover:border-sky-500/60 flex items-center justify-between gap-1.5 cursor-pointer transition"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: isVisited ? "#10b981" : currentStop.accent }}
              />
              <span className="text-[11px] font-semibold text-slate-900 dark:text-white truncate">
                {currentStop.label}
              </span>
            </span>
            <span className="text-[9.5px] font-medium text-sky-700 dark:text-sky-300 inline-flex items-center gap-0.5 shrink-0">
              {isAtStop ? (
                <>
                  <DoorOpen className="w-3 h-3" /> Enter
                </>
              ) : (
                <>
                  <Navigation className="w-2.5 h-2.5" /> {stepIdx + 1}/{GUIDE_STOPS.length}
                </>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next stop"
            className="w-7 h-7 rounded-md bg-white/60 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-100 cursor-pointer shrink-0 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Minimize guide"
            className="w-6 h-6 rounded hover:bg-slate-500/15 flex items-center justify-center text-slate-500 dark:text-slate-400 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Clickable step dots for direct jump */}
        <div className="flex items-center justify-between gap-2 px-0.5">
          <p className="text-[10px] leading-tight text-slate-600 dark:text-slate-300 truncate">
            {liveHint}
          </p>
          <div className="flex items-center gap-1 shrink-0" role="tablist" aria-label="Guide stops">
            {GUIDE_STOPS.map((stop, idx) => {
              const active = idx === stepIdx;
              const visited = discoveredZones.includes(stop.id);
              return (
                <button
                  key={stop.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Jump to ${stop.label}`}
                  onClick={() => {
                    setStepIdx(idx);
                    teleportTo(stop.id, false);
                  }}
                  style={{
                    backgroundColor: active ? stop.accent : visited ? "#10b981" : undefined,
                  }}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    active ? "w-3.5" : "w-1.5 bg-slate-400/50 dark:bg-slate-600/80"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
