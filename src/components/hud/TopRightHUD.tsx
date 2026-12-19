"use client";

import {
  FileText,
  Gamepad2,
  Mail,
  Map as MapIcon,
  Menu,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useGameStore } from "@/store/useGameStore";

function HudTooltip({
  text,
  align = "center",
  children,
}: {
  text: string;
  align?: "center" | "right";
  children: React.ReactNode;
}) {
  return (
    <div className="relative group inline-flex hover:z-30 has-[:focus-visible]:z-30">
      {children}
      <div
        role="tooltip"
        className={`pointer-events-none absolute top-full mt-2 z-50 whitespace-nowrap rounded-md px-2.5 py-1 text-[10px] font-medium shadow-lg border transition-all duration-150 opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-has-[:focus-visible]:opacity-100 group-has-[:focus-visible]:translate-y-0 bg-slate-900 text-slate-100 border-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-300 ${
          align === "right" ? "right-0" : "left-1/2 -translate-x-1/2"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute -top-1 w-2 h-2 rotate-45 border-l border-t bg-slate-900 border-slate-700 dark:bg-slate-100 dark:border-slate-300 ${
            align === "right" ? "right-2.5" : "left-1/2 -translate-x-1/2"
          }`}
        />
        <span className="relative">{text}</span>
      </div>
    </div>
  );
}

export default function TopRightHUD() {
  const theme = useGameStore((s) => s.theme);
  const toggleTheme = useGameStore((s) => s.toggleTheme);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const openModal = useGameStore((s) => s.openModal);

  return (
    <div className="no-print fixed top-0 right-0 z-20 safe-top safe-right pointer-events-none flex flex-col items-end">
      {/* Quick Action Bar (cleanly fits right half on narrow 320px–390px phones) */}
      <div className="gta-panel-sm pointer-events-auto p-1.5 flex flex-wrap justify-end items-center gap-1 max-w-[45vw] sm:max-w-none overflow-visible">
        <HudTooltip text="Full Résumé / PDF (Key C)">
          <button
            type="button"
            onClick={() => openModal({ type: "cv" })}
            className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-[10px] flex items-center gap-1 cursor-pointer transition"
            aria-label="Open full readable CV and download"
          >
            <FileText className="w-3 h-3" />
            <span>CV</span>
          </button>
        </HudTooltip>

        <HudTooltip text="Mini Games Arcade">
          <button
            type="button"
            onClick={() => openModal({ type: "arcade" })}
            className="p-1.5 rounded bg-pink-500/20 hover:bg-pink-500/35 text-pink-700 dark:text-pink-300 cursor-pointer transition"
            aria-label="Open Mini Games Arcade"
          >
            <Gamepad2 className="w-3.5 h-3.5" />
          </button>
        </HudTooltip>

        <HudTooltip text="Contact & Freelance">
          <button
            type="button"
            onClick={() => openModal({ type: "contact" })}
            className="p-1.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-800 dark:text-amber-300 cursor-pointer transition"
            aria-label="Open Contact page"
          >
            <Mail className="w-3.5 h-3.5" />
          </button>
        </HudTooltip>

        <HudTooltip text="City Map & Fast Travel (Key M)" align="right">
          <button
            type="button"
            onClick={() => openModal({ type: "map" })}
            className="p-1.5 rounded bg-sky-500/20 hover:bg-sky-500/35 text-sky-800 dark:text-sky-300 cursor-pointer transition"
            aria-label="Open full fast-travel map"
          >
            <MapIcon className="w-3.5 h-3.5" />
          </button>
        </HudTooltip>

        {/* Light = Day / Dark = Night Toggle */}
        <HudTooltip
          text={theme === "light" ? "Switch to Dark / Night Mode" : "Switch to Light / Day Mode"}
          align="right"
        >
          <button
            type="button"
            onClick={toggleTheme}
            className="px-1.5 py-1 rounded bg-orange-500/20 hover:bg-orange-500/35 text-amber-900 dark:text-amber-200 cursor-pointer transition flex items-center gap-1 font-pixel text-[8px]"
            aria-label={
              theme === "light"
                ? "Light mode (Day) active. Switch to Dark mode (Night)."
                : "Dark mode (Night) active. Switch to Light mode (Day)."
            }
          >
            {theme === "light" ? <Sun className="w-3.5 h-3.5 text-amber-600" /> : <Moon className="w-3.5 h-3.5 text-sky-300" />}
            <span className="hidden lg:inline">{theme === "light" ? "DAY" : "NIGHT"}</span>
          </button>
        </HudTooltip>

        <HudTooltip text={muted ? "Enable 8-bit Sound Effects" : "Mute Sound Effects"} align="right">
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 rounded bg-stone-500/15 hover:bg-stone-500/30 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer transition"
            aria-label={muted ? "Unmute 8-bit sound effects" : "Mute sound effects"}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 opacity-60" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-500" />}
          </button>
        </HudTooltip>

        <HudTooltip text="Pages & Quick Menu" align="right">
          <button
            type="button"
            onClick={() => openModal({ type: "menu" })}
            className="p-1.5 rounded bg-stone-500/15 hover:bg-stone-500/30 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer transition"
            aria-label="Open navigation menu"
          >
            <Menu className="w-3.5 h-3.5" />
          </button>
        </HudTooltip>
      </div>
    </div>
  );
}
