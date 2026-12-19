"use client";

import { useEffect, useMemo, useState } from "react";
import { Compass, Navigation, X } from "lucide-react";
import { EXPLORABLE_ZONE_IDS, type ZoneId } from "@/data/portfolio";
import { generateAvatarDataUrl } from "@/game/systems/textures";
import { isCompactOrTouch } from "@/lib/input";
import { useGameStore } from "@/store/useGameStore";

const GUIDE_STOPS: { id: ZoneId; label: string }[] = [
  { id: "work", label: "Work HQ" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "arcade", label: "Arcade" },
  { id: "education", label: "Education" },
  { id: "hobbies", label: "Hobbies" },
  { id: "contact", label: "Contact" },
  { id: "hub", label: "About" },
];

export default function InteractiveGuide() {
  const [dismissed, setDismissed] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isTouch, setIsTouch] = useState(false);
  const currentInteriorId = useGameStore((s) => s.currentInteriorId);
  const discoveredZones = useGameStore((s) => s.discoveredZones);
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const modal = useGameStore((s) => s.modal);
  const skillsFloorOpen = useGameStore((s) => s.skillsFloorOpen);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const enterBuilding = useGameStore((s) => s.enterBuilding);

  useEffect(() => {
    setAvatarUrl(generateAvatarDataUrl());
    const sync = () => setIsTouch(isCompactOrTouch());
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const totalStops = EXPLORABLE_ZONE_IDS.length;
  const visitedCount = discoveredZones.length;

  const nextStop = useMemo(() => {
    return (
      GUIDE_STOPS.find((s) => s.id !== "hub" && !discoveredZones.includes(s.id)) ??
      GUIDE_STOPS[0]
    );
  }, [discoveredZones]);

  const guidance = useMemo(() => {
    if (currentInteriorId === "skills") {
      return isTouch
        ? "Explore skills here, or step into the elevator for the full list."
        : "Take the elevator up to see all skills on Floor 2.";
    }
    if (currentInteriorId === "work") {
      return "Meet the receptionist, check the 5 desks, or ride the elevator up.";
    }
    if (currentInteriorId === "education") {
      return "View schools here, or ride the elevator up to the library.";
    }
    if (currentInteriorId) {
      return isTouch ? "Tap any spot inside to open it." : "Press E or click any spot inside.";
    }
    if (nearby?.kind === "zone") {
      return isTouch ? "Tap Enter to step inside." : "Press E to step inside.";
    }
    if (visitedCount >= totalStops) {
      return "You've visited every building. Try the Arcade or say hi!";
    }
    return `Start with ${nextStop.label} — I'll take you right to the door.`;
  }, [currentInteriorId, isTouch, nearby, nextStop.label, totalStops, visitedCount]);

  if (modal || skillsFloorOpen) return null;

  if (dismissed) {
    return (
      <div className="no-print fixed top-[82px] right-2 sm:top-auto sm:bottom-[76px] sm:right-4 z-20 safe-right">
        <button
          type="button"
          onClick={() => setDismissed(false)}
          aria-label="Open guide"
          className="gta-panel-sm px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-900 dark:text-slate-100 cursor-pointer hover:brightness-105 active:scale-95 transition shadow-md"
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

  const handleGo = () => {
    if (nearby?.kind === "zone" && nearby.zoneId) {
      enterBuilding(nearby.zoneId);
    } else {
      teleportTo(nextStop.id, false);
    }
  };

  return (
    <div className="no-print fixed top-[82px] right-2 sm:top-auto sm:bottom-[76px] sm:right-4 z-20 safe-right pointer-events-none">
      {/* Minimalistic dismissible in-world guide companion */}
      <div className="pointer-events-auto gta-panel animate-panel-in flex items-center gap-2.5 px-2.5 py-2 max-w-[272px] sm:max-w-[300px] shadow-xl">
        {/* Companion character avatar */}
        <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-sky-400/60 bg-slate-900 shrink-0 shadow-sm">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Guide" className="w-full h-full pixelated" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sky-300">
              <Compass className="w-4 h-4" />
            </div>
          )}
          <span className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-slate-900" />
        </div>

        {/* Short contextual bubble + single CTA */}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[10.5px] leading-snug text-slate-800 dark:text-slate-100">
              {guidance}
            </p>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Close guide"
              className="p-0.5 -mr-1 -mt-0.5 rounded hover:bg-slate-500/15 text-slate-500 dark:text-slate-400 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {!currentInteriorId && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9.5px] text-slate-500 dark:text-slate-400 font-medium">
                {visitedCount}/{totalStops} visited
              </span>
              <button
                type="button"
                onClick={handleGo}
                className="px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer transition"
              >
                <Navigation className="w-2.5 h-2.5" />
                {nearby?.kind === "zone" ? "Enter" : `Go to ${nextStop.label}`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
