"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { generateAvatarDataUrl } from "@/game/systems/textures";
import { PROFILE } from "@/data/portfolio";
import { useGameStore } from "@/store/useGameStore";

const CAPABILITIES = ["Backend & APIs", "AI & Automation", "Product & UI"];

export default function LoadingScreen() {
  const ready = useGameStore((s) => s.gameReady);
  const [minElapsed, setMinElapsed] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    setAvatarUrl(generateAvatarDataUrl());
    const t = window.setTimeout(() => setMinElapsed(true), 5000);
    return () => window.clearTimeout(t);
  }, []);

  const hiding = ready && (minElapsed || skipped);

  useEffect(() => {
    if (!hiding) return;
    const t = window.setTimeout(() => setMounted(false), 480);
    return () => window.clearTimeout(t);
  }, [hiding]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f5f7fb] dark:bg-[#090d1f] text-slate-900 dark:text-slate-100 p-5 sm:p-8 transition-all duration-500 ease-out ${
        hiding ? "opacity-0 scale-[1.02] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-xl p-6 flex flex-col items-center text-center gap-4 animate-rise-in">
        {/* Avatar */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-amber-500/70 shadow-md bg-slate-900">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Ketan Jakhar"
              className="w-full h-full pixelated"
            />
          ) : (
            <div className="w-full h-full bg-slate-800" />
          )}
          <span className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
        </div>

        {/* Name & Positioning */}
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {PROFILE.name}
          </h1>
          <p className="text-xs sm:text-sm font-medium text-sky-700 dark:text-sky-300">
            {PROFILE.title}
          </p>
          <p className="inline-flex items-center justify-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <MapPin className="w-3 h-3 text-orange-500" />
            {PROFILE.shortLocation} · Remote at Sephora
          </p>
        </div>

        {/* Short Human Intro */}
        <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          {PROFILE.personalBio}
        </p>

        {/* 3 Clean Capability Chips */}
        <div className="flex flex-wrap justify-center gap-1.5">
          {CAPABILITIES.map((cap) => (
            <span
              key={cap}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              {cap}
            </span>
          ))}
        </div>

        {/* Smooth Shimmer Progress Bar */}
        <div className="w-full space-y-1.5 pt-1">
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden relative">
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400 animate-shimmer" />
          </div>
          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>{hiding ? "Ready" : "Loading interactive portfolio…"}</span>
            {ready && !hiding && (
              <button
                type="button"
                onClick={() => setSkipped(true)}
                className="text-sky-600 dark:text-sky-400 hover:underline font-medium cursor-pointer"
              >
                Skip
              </button>
            )}
          </div>
        </div>

        {/* Direct Mobile-First Escape Links */}
        <div className="w-full pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-4 text-xs font-medium">
          <Link
            href="/about"
            className="text-slate-700 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 inline-flex items-center gap-1 transition"
          >
            About <ArrowRight className="w-3 h-3" />
          </Link>
          <Link
            href="/projects"
            className="text-slate-700 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 transition"
          >
            Projects
          </Link>
          <Link
            href="/contact"
            className="text-emerald-700 dark:text-emerald-400 hover:underline transition"
          >
            Contact
          </Link>
        </div>
      </div>

      {/* Availability Footer */}
      <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        {PROFILE.availability}
      </p>
    </div>
  );
}
