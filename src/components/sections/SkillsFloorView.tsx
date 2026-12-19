"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft, Layers } from "lucide-react";
import { SkillChip } from "@/components/ui/SkillLogo";
import { SKILL_CATEGORIES } from "@/data/portfolio";
import { eventBus } from "@/game/events";
import { useGameStore } from "@/store/useGameStore";

/** Dedicated full-floor view representing Skills Building Floor 2 (NOT a popup modal!). */
export default function SkillsFloorView() {
  const open = useGameStore((s) => s.skillsFloorOpen);
  const exitInterior = useGameStore((s) => s.exitInterior);
  const setSkillsFloorOpen = useGameStore((s) => s.setSkillsFloorOpen);
  const [filter, setFilter] = useState<string>("all");

  if (!open) return null;

  const visible =
    filter === "all"
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.id === filter);

  const returnToFloor1 = () => {
    setSkillsFloorOpen(false);
    eventBus.emit("skills:returnToF1");
  };

  const exitToCity = () => {
    setSkillsFloorOpen(false);
    exitInterior();
  };

  return (
    <section
      aria-label="Skills Building Floor 2"
      className="fixed inset-0 z-40 bg-[#f4f7fb] dark:bg-[#090f1d] text-slate-900 dark:text-slate-100 flex flex-col animate-panel-in overflow-hidden"
    >
      {/* Top Floor Bar */}
      <header className="shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 sm:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/35 flex items-center justify-center text-sky-600 dark:text-sky-300">
            <Layers className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold tracking-tight leading-tight">
              Skills · Floor 2
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Complete stack across {SKILL_CATEGORIES.length} areas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={returnToFloor1}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer transition"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            Elevator to F1
          </button>
          <button
            type="button"
            onClick={exitToCity}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            City
          </button>
        </div>
      </header>

      {/* Filter Pills */}
      <div className="shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/50 px-4 sm:px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition ${
            filter === "all"
              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              : "bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70"
          }`}
        >
          All ({SKILL_CATEGORIES.reduce((n, c) => n + c.items.length, 0)})
        </button>
        {SKILL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilter(cat.id)}
            style={filter === cat.id ? { backgroundColor: cat.color, color: "#0f172a" } : undefined}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition ${
              filter === cat.id
                ? "font-semibold shadow-sm"
                : "bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70"
            }`}
          >
            {cat.shortLabel}
          </button>
        ))}
      </div>

      {/* Scrollable Comprehensive Skills Grid */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.label}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {cat.items.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {cat.items.map((item) => (
                  <SkillChip key={item} name={item} size="sm" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
