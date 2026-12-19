"use client";

import { useGameStore } from "@/store/useGameStore";
import { PROFILE } from "@/data/portfolio";

export default function LoadingScreen() {
  const ready = useGameStore((s) => s.gameReady);
  if (ready) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fef6e4] dark:bg-[#090d1f] text-stone-900 dark:text-slate-100 p-6 transition-colors">
      <div className="flex flex-col items-center gap-4 max-w-sm text-center">
        <div className="w-16 h-16 rounded-xl border-2 border-sky-500/80 dark:border-sky-400/70 bg-sky-500/15 flex items-center justify-center animate-pulse shadow-lg">
          <span className="text-2xl">🌆</span>
        </div>
        <h1 className="font-pixel text-lg sm:text-xl tracking-wider text-amber-900 dark:text-amber-300">
          {PROFILE.hudName}
        </h1>
        <p className="text-xs sm:text-sm text-stone-700 dark:text-slate-300">
          Opening <span className="text-amber-700 dark:text-sky-400 font-semibold">{PROFILE.worldName}</span>...
        </p>
        <div className="w-56 h-2.5 rounded-sm border border-amber-700/40 dark:border-slate-600 bg-amber-100 dark:bg-slate-900 overflow-hidden">
          <div className="h-full w-2/3 bg-gradient-to-r from-amber-600 via-orange-500 to-sky-500 animate-pulse" />
        </div>
        <p className="text-[11px] text-stone-600 dark:text-slate-400">
          <span className="hidden md:inline">Arrow Keys / WASD to Move · Click to Walk</span>
          <span className="md:hidden">Use the Joystick &amp; Tap to Explore</span>
        </p>
      </div>
    </div>
  );
}
