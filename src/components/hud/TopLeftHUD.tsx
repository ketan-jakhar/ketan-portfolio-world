"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, MapPin, Sparkles, User } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { generateAvatarDataUrl } from "@/game/systems/textures";
import { useGameStore } from "@/store/useGameStore";
import MiniRadar from "@/components/hud/MiniRadar";

export default function TopLeftHUD() {
  const aboutExpanded = useGameStore((s) => s.aboutExpanded);
  const setAboutExpanded = useGameStore((s) => s.setAboutExpanded);
  const openModal = useGameStore((s) => s.openModal);
  const radarOpenMobile = useGameStore((s) => s.radarOpenMobile);
  const setRadarOpenMobile = useGameStore((s) => s.setRadarOpenMobile);
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    setAvatarUrl(generateAvatarDataUrl());
  }, []);

  return (
    <>
      <div className="no-print fixed top-0 left-0 z-20 safe-top safe-left pointer-events-none flex flex-col gap-1.5 sm:gap-2 max-w-[49vw] sm:max-w-[56vw] md:max-w-[268px]">
        {/* GTA Player Identity Card */}
        <div className="gta-panel pointer-events-auto p-2 md:p-2.5">
        <button
          type="button"
          onClick={() => setAboutExpanded(!aboutExpanded)}
          className="w-full flex items-center gap-2 text-left group cursor-pointer"
          aria-expanded={aboutExpanded}
          aria-label="Toggle quick bio details"
        >
          <div className="relative w-9 h-9 md:w-12 md:h-12 shrink-0 rounded-md overflow-hidden border border-amber-500/80 bg-slate-900 shadow-inner">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Ketan Jakhar pixel avatar"
                className="w-full h-full pixelated"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-800">
                <User className="w-5 h-5 text-amber-400" />
              </div>
            )}
            <span
              className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-slate-950"
              title={PROFILE.availabilityDetail}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <h1 className="font-pixel text-[11px] md:text-[13px] leading-tight gta-title truncate">
                {PROFILE.hudName}
              </h1>
              <span className="hidden md:inline-flex gta-muted group-hover:text-amber-500">
                {aboutExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </span>
            </div>
            <p className="text-[10px] md:text-[11px] font-semibold leading-tight">
              Fullstack AI Engineer
            </p>
            <p className="text-[9px] md:text-[9.5px] font-medium text-sky-700 dark:text-sky-300 leading-tight">
              AI Builder · Agents &amp; Apps @ SEPHORA
            </p>
            <div className="flex items-center gap-1 text-[9px] gta-muted mt-0.5">
              <MapPin className="w-2.5 h-2.5 text-orange-500 shrink-0" />
              <span className="truncate">{PROFILE.shortLocation}</span>
            </div>
          </div>
        </button>

        {/* Prominent Availability Badge */}
        <div className="desktop-hud-only-flex mt-2 items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/15 border border-emerald-600/35 dark:border-emerald-400/35">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="font-pixel text-[8.5px] text-emerald-800 dark:text-emerald-300 tracking-wide truncate">
            {PROFILE.availability}
          </span>
        </div>

        {/* GTA-Style Status Bars */}
        <div className="desktop-hud-only-flex flex-col gap-1.5 mt-2 pt-2 border-t border-[var(--hud-divider)]">
          {PROFILE.hudBars.map((bar) => (
            <div key={bar.id} title={bar.detail} className="flex items-center gap-2 text-[9px] cursor-help">
              <span className="w-10 font-pixel gta-muted tracking-wide">
                {bar.label}
              </span>
              <div className="flex-1 h-2 bg-stone-900/15 dark:bg-slate-950/90 border border-stone-600/30 dark:border-slate-600/60 overflow-hidden">
                <div
                  style={{ width: `${bar.value}%`, backgroundColor: bar.color }}
                  className="h-full transition-all"
                />
              </div>
              <span className="w-[68px] text-right font-mono-code text-[9px] truncate">
                {bar.text}
              </span>
            </div>
          ))}
        </div>

        {/* Expandable Quick-Bio Popover */}
        {aboutExpanded && (
          <div className="mt-2 pt-2 border-t border-[var(--hud-divider)] space-y-2 text-[11px] leading-snug">
            <p className="gta-muted italic">&ldquo;{PROFILE.tagline}&rdquo;</p>
            <div className="space-y-1">
              <div className="flex items-center gap-1 font-pixel text-[8px] text-sky-600 dark:text-sky-300">
                <Sparkles className="w-3 h-3" /> CURRENT FOCUS
              </div>
              <ul className="space-y-0.5 text-[10px] gta-muted list-disc pl-3.5">
                {PROFILE.nowFocus.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => openModal({ type: "about" })}
                className="py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-stone-950 font-pixel text-[8px] transition cursor-pointer"
              >
                ABOUT
              </button>
              <button
                type="button"
                onClick={() => openModal({ type: "projects" })}
                className="py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-white font-pixel text-[8px] transition cursor-pointer"
              >
                PROJECTS
              </button>
              <button
                type="button"
                onClick={() => openModal({ type: "hobbies" })}
                className="py-1.5 rounded bg-orange-500 hover:bg-orange-400 text-white font-pixel text-[8px] transition cursor-pointer"
              >
                HOBBIES
              </button>
              <button
                type="button"
                onClick={() => openModal({ type: "contact" })}
                className="py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-[8px] transition cursor-pointer"
              >
                CONTACT
              </button>
            </div>
          </div>
        )}
      </div>

        {/* Mobile Collapsible Radar Toggle Pill (keeps bottom-left clear for Virtual Joystick!) */}
        <div className="mobile-hud-only pointer-events-auto flex-col gap-1.5 items-start">
          <button
            type="button"
            onClick={() => setRadarOpenMobile(!radarOpenMobile)}
            className="gta-panel-sm px-2 py-1 flex items-center gap-1.5 text-[8.5px] font-pixel text-amber-800 dark:text-sky-300"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {radarOpenMobile ? "HIDE RADAR" : "CITY RADAR"}
          </button>
          {radarOpenMobile && <MiniRadar compact />}
        </div>
      </div>

      {/* Desktop GTA-Classic Bottom-Left Clickable City Radar Map */}
      <div className="no-print desktop-hud-only fixed bottom-0 left-0 z-20 safe-bottom safe-left pointer-events-auto">
        <MiniRadar />
      </div>
    </>
  );
}
