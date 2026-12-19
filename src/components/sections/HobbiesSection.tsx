"use client";

import Link from "next/link";
import { Gamepad2, Sparkles } from "lucide-react";
import { HOBBIES, PROFILE } from "@/data/portfolio";

export default function HobbiesSection() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-pixel text-base sm:text-lg gta-title">
          HOBBIES &amp; FUN FACTS
        </h2>
        <p className="text-xs gta-muted mt-0.5">
          Chittorgarh, Rajasthan · Beyond terminals.
        </p>
      </div>

      {/* Hobbies Cards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {HOBBIES.map((h) => (
          <div
            key={h.id}
            className={`rounded-xl border p-4 space-y-2 transition ${
              h.editableNote
                ? "border-dashed border-amber-500/60 bg-amber-500/5"
                : "border-stone-400/35 dark:border-slate-700 bg-white/60 dark:bg-slate-900/65 hover:border-amber-500/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl" aria-hidden="true">
                {h.emoji}
              </span>
              <span className="font-pixel text-[8px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                {h.tag}
              </span>
            </div>
            <h3 className="font-pixel text-[10px] sm:text-[11px] leading-snug">
              {h.title}
            </h3>
            <p className="text-[11px] opacity-80">{h.description}</p>
          </div>
        ))}
      </div>

      {/* Mini Games Arcade CTA */}
      <div className="rounded-xl border border-pink-500/40 bg-pink-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Gamepad2 className="w-6 h-6 text-pink-600 dark:text-pink-400 shrink-0" />
          <div>
            <h3 className="font-pixel text-[11px] text-pink-700 dark:text-pink-300">
              PLAY MINI GAMES IN KETAN CITY
            </h3>
            <p className="text-xs opacity-85">
              Bug Squasher (Jira Agent), Kafka Packet Catch &amp; AI Stack Match — playable on mobile &amp; desktop!
            </p>
          </div>
        </div>
        <Link
          href="/?view=arcade"
          className="px-3.5 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-pixel text-[10px] transition shrink-0"
        >
          OPEN ARCADE →
        </Link>
      </div>

      {/* Fun Facts List */}
      <div className="rounded-xl border border-sky-500/35 bg-sky-500/5 p-4 space-y-3">
        <div className="flex items-center gap-2 font-pixel text-[11px] text-sky-700 dark:text-sky-300">
          <Sparkles className="w-4 h-4" />
          QUICK FACTS
        </div>
        <div className="flex flex-wrap gap-2">
          {PROFILE.funFacts.map((fact, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/60 dark:bg-slate-900/65 border border-sky-500/25 text-xs"
            >
              <span className="font-pixel text-[8px] w-4 h-4 rounded bg-sky-500/20 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="opacity-90">{fact}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
