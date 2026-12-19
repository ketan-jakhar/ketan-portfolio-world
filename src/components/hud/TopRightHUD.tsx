"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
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
        className={`pointer-events-none hidden sm:block absolute top-full mt-2 z-50 whitespace-nowrap rounded-md px-2.5 py-1 text-[10px] font-medium shadow-lg border transition-all duration-150 opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-has-[:focus-visible]:opacity-100 group-has-[:focus-visible]:translate-y-0 bg-slate-900 text-slate-100 border-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-300 ${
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const openAndCollapse = (type: "cv" | "arcade" | "contact" | "map" | "menu") => {
    setMobileOpen(false);
    openModal({ type });
  };

  return (
    <div className="no-print fixed top-0 right-0 z-20 safe-top safe-right pointer-events-none flex flex-col items-end">
      {/* Desktop / Tablet Horizontal Action Bar */}
      <div className="hidden sm:flex gta-panel-sm pointer-events-auto p-1.5 justify-end items-center gap-1 overflow-visible">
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

        <HudTooltip text={muted ? "Enable Sound Effects" : "Mute Sound Effects"} align="right">
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 rounded bg-stone-500/15 hover:bg-stone-500/30 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer transition"
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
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

      {/* Mobile Collapsible Vertical Action Drawer */}
      <div className="sm:hidden pointer-events-auto flex flex-col items-end gap-1.5">
        <div className="gta-panel-sm p-1 flex items-center gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded bg-orange-500/20 text-amber-900 dark:text-amber-200 cursor-pointer transition"
            aria-label={theme === "light" ? "Switch to Night mode" : "Switch to Day mode"}
          >
            {theme === "light" ? <Sun className="w-4 h-4 text-amber-600" /> : <Moon className="w-4 h-4 text-sky-300" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Collapse quick actions" : "Expand quick actions"}
            className="px-2 py-1.5 rounded bg-slate-900/90 text-slate-100 dark:bg-slate-100 dark:text-slate-900 flex items-center gap-1 font-pixel text-[10px] cursor-pointer transition"
          >
            <Menu className="w-3.5 h-3.5" />
            {mobileOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="gta-panel-sm animate-panel-in p-1.5 flex flex-col items-stretch gap-1 min-w-[144px] shadow-xl">
            <button
              type="button"
              onClick={() => openAndCollapse("cv")}
              className="px-2.5 py-2 rounded bg-emerald-600 text-white font-pixel text-[10px] flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Résumé / CV</span>
            </button>
            <button
              type="button"
              onClick={() => openAndCollapse("arcade")}
              className="px-2.5 py-2 rounded bg-pink-500/20 text-pink-800 dark:text-pink-200 font-pixel text-[10px] flex items-center gap-2 cursor-pointer"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Arcade</span>
            </button>
            <button
              type="button"
              onClick={() => openAndCollapse("contact")}
              className="px-2.5 py-2 rounded bg-amber-500/20 text-amber-900 dark:text-amber-200 font-pixel text-[10px] flex items-center gap-2 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact</span>
            </button>
            <button
              type="button"
              onClick={() => openAndCollapse("map")}
              className="px-2.5 py-2 rounded bg-sky-500/20 text-sky-900 dark:text-sky-200 font-pixel text-[10px] flex items-center gap-2 cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="px-2.5 py-2 rounded bg-stone-500/15 dark:bg-slate-800 font-pixel text-[10px] flex items-center gap-2 cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 opacity-70" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-500" />}
              <span>{muted ? "Sound Off" : "Sound On"}</span>
            </button>
            <button
              type="button"
              onClick={() => openAndCollapse("menu")}
              className="px-2.5 py-2 rounded bg-stone-500/15 dark:bg-slate-800 font-pixel text-[10px] flex items-center gap-2 cursor-pointer"
            >
              <Menu className="w-3.5 h-3.5" />
              <span>Pages</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
