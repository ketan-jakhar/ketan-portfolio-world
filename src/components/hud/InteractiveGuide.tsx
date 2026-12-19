"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Compass,
  FileText,
  Mail,
  MapPin,
  Navigation,
  Sparkles,
  X,
} from "lucide-react";
import { EXPLORABLE_ZONE_IDS, type ZoneId } from "@/data/portfolio";
import { isCompactOrTouch } from "@/lib/input";
import { useGameStore } from "@/store/useGameStore";

const GUIDE_STOPS: {
  id: ZoneId;
  label: string;
  desc: string;
  accent: string;
}[] = [
  { id: "work", label: "Work", desc: "Roles and teams", accent: "#a78bfa" },
  { id: "skills", label: "Skills", desc: "Languages and tools", accent: "#38bdf8" },
  { id: "projects", label: "Projects", desc: "Selected builds", accent: "#f472b6" },
  { id: "arcade", label: "Arcade", desc: "Quick browser games", accent: "#ec4899" },
  { id: "education", label: "Education", desc: "College and start", accent: "#ef4444" },
  { id: "hub", label: "About me", desc: "Bio and background", accent: "#0ea5e9" },
  { id: "hobbies", label: "Hobbies", desc: "Life outside code", accent: "#fb923c" },
  { id: "contact", label: "Contact", desc: "Email and form", accent: "#10b981" },
];

export default function InteractiveGuide() {
  const [open, setOpen] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const activeZoneId = useGameStore((s) => s.activeZoneId);
  const currentInteriorId = useGameStore((s) => s.currentInteriorId);
  const discoveredZones = useGameStore((s) => s.discoveredZones);
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const modal = useGameStore((s) => s.modal);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const openModal = useGameStore((s) => s.openModal);

  useEffect(() => {
    const sync = () => setIsTouch(isCompactOrTouch());
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const totalStops = EXPLORABLE_ZONE_IDS.length;
  const visitedCount = discoveredZones.length;

  const nextStop = useMemo(() => {
    return (
      GUIDE_STOPS.find(
        (s) => s.id !== "hub" && !discoveredZones.includes(s.id)
      ) ?? GUIDE_STOPS[0]
    );
  }, [discoveredZones]);

  const contextTip = useMemo(() => {
    if (currentInteriorId) {
      return isTouch
        ? "Tap glowing stations to inspect, or walk onto stairs to reach the next floor."
        : "Walk up to glowing stations and press E to inspect, or climb stairs to reach Floor 2.";
    }
    if (nearby?.kind === "zone") {
      return isTouch
        ? "You're near a building! Tap the Enter button below to step inside."
        : "You're near a building! Press E or click the button below to step inside.";
    }
    if (nearby?.kind === "npc") {
      return isTouch
        ? "Tap Talk to chat with this local guide."
        : "Press E to chat with this local guide.";
    }
    if (visitedCount === 0) {
      return "Pick a spot below to jump straight there, or walk around the square.";
    }
    if (visitedCount >= totalStops) {
      return "You've visited every building. Play a quick game or send a note anytime.";
    }
    return `${visitedCount} of ${totalStops} visited. Try ${nextStop.label} next.`;
  }, [currentInteriorId, isTouch, nearby, nextStop.label, totalStops, visitedCount]);

  if (modal) return null;

  const goTo = (zoneId: ZoneId) => {
    teleportTo(zoneId, false);
    if (isTouch) setOpen(false);
  };

  return (
    <div className="no-print fixed top-14 right-2 sm:top-auto sm:bottom-4 sm:right-4 z-20 safe-right pointer-events-none flex flex-col items-end gap-2">
      {/* Expanded Interactive Guide Card */}
      {open && (
        <div className="pointer-events-auto gta-panel w-[264px] sm:w-[292px] p-3 flex flex-col gap-2.5 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-600 dark:text-sky-300 shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-[12px] font-semibold leading-tight text-slate-900 dark:text-white">
                  Where to go
                </h2>
                <p className="text-[10px] text-slate-600 dark:text-slate-300">
                  {visitedCount} of {totalStops} visited
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close guide"
              className="p-1 rounded hover:bg-slate-500/15 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full rounded-full bg-slate-300/60 dark:bg-slate-700/70 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.round((visitedCount / totalStops) * 100))}%` }}
            />
          </div>

          {/* Live Context Tip */}
          <div className="rounded-lg bg-sky-500/10 border border-sky-500/25 px-2.5 py-2 text-[11px] leading-snug text-slate-800 dark:text-slate-100 flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
            <span>{contextTip}</span>
          </div>

          {/* One-click Suggested Next Stop */}
          <button
            type="button"
            onClick={() => goTo(nextStop.id)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center justify-between cursor-pointer transition"
          >
            <span className="flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" />
              Next: {nextStop.label}
            </span>
            <span className="text-[10px] opacity-90">Go →</span>
          </button>

          {/* Direct Quick-Warp Grid */}
          <div className="grid grid-cols-2 gap-1.5">
            {GUIDE_STOPS.map((stop) => {
              const visited = discoveredZones.includes(stop.id);
              const active = activeZoneId === stop.id && !currentInteriorId;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => goTo(stop.id)}
                  className={`text-left px-2 py-1.5 rounded-md border text-[10px] transition cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "bg-sky-500/20 border-sky-500/60 text-slate-900 dark:text-white font-semibold"
                      : "bg-white/40 dark:bg-slate-800/60 border-slate-300/60 dark:border-slate-700/70 hover:bg-white/75 dark:hover:bg-slate-700/70 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: visited ? "#10b981" : stop.accent }}
                  />
                  <span className="truncate">{stop.label}</span>
                </button>
              );
            })}
          </div>

          {/* Fast Recruiter Shortcuts */}
          <div className="flex gap-1.5 pt-0.5 border-t border-slate-300/40 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openModal({ type: "cv" });
              }}
              className="flex-1 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition"
            >
              <FileText className="w-3 h-3" />
              View CV
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openModal({ type: "contact" });
              }}
              className="flex-1 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition"
            >
              <Mail className="w-3 h-3" />
              Contact
            </button>
          </div>

          {/* Device-appropriate 1-line hint */}
          <p className="text-[9.5px] text-center text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
            <MapPin className="w-3 h-3" />
            {isTouch
              ? "Joystick to walk · Tap to enter buildings"
              : "WASD / Arrows or click to walk · E near any building"}
          </p>
        </div>
      )}

      {/* Sleek Floating Toggle Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close interactive city guide" : "Open interactive city guide"}
        className="pointer-events-auto gta-panel-sm px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-900 dark:text-slate-100 cursor-pointer hover:brightness-105 transition shadow-lg"
      >
        <Compass className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
        <span>{open ? "Close" : "Guide"}</span>
        {!open && visitedCount < totalStops && (
          <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[8.5px] leading-none font-bold">
            {visitedCount}/{totalStops}
          </span>
        )}
      </button>
    </div>
  );
}
