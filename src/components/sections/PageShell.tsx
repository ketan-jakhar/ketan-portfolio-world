"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useGameStore } from "@/store/useGameStore";

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
  { href: "/hobbies", label: "Hobbies" },
  { href: "/contact", label: "Contact" },
];

export default function PageShell({
  activeHref,
  children,
}: {
  activeHref: string;
  children: React.ReactNode;
}) {
  const theme = useGameStore((s) => s.theme);
  const toggleTheme = useGameStore((s) => s.toggleTheme);
  const hydrateTheme = useGameStore((s) => s.hydrateTheme);

  useEffect(() => {
    hydrateTheme();
  }, [hydrateTheme]);

  return (
    <div className="min-h-screen bg-[#fef6e4] dark:bg-[#090d1f] text-stone-900 dark:text-slate-100 transition-colors">
      <header className="sticky top-0 z-30 border-b border-amber-700/20 dark:border-slate-800 bg-[#fff9eb]/90 dark:bg-[#0b1120]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-pixel text-[9px] transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              CITY MAP
            </Link>
            <span className="font-pixel text-[11px] gta-title hidden sm:inline">
              {PROFILE.name} · Portfolio
            </span>
          </div>

          <nav className="flex items-center gap-0.5 sm:gap-2 overflow-x-auto max-w-full">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-medium whitespace-nowrap transition ${
                  activeHref === l.href
                    ? "bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/40"
                    : "text-stone-700 dark:text-slate-200 hover:bg-stone-500/10 dark:hover:bg-slate-800"
                }`}
              >
                {l.label}
              </Link>
            ))}

            <button
              type="button"
              onClick={toggleTheme}
              className="ml-1 p-1.5 rounded-md border border-amber-600/30 dark:border-slate-700 bg-amber-500/10 dark:bg-slate-800 cursor-pointer"
              aria-label="Toggle Light/Day and Dark/Night mode"
              title={theme === "light" ? "Switch to Dark / Night" : "Switch to Light / Day"}
            >
              {theme === "light" ? (
                <Sun className="w-4 h-4 text-amber-600" />
              ) : (
                <Moon className="w-4 h-4 text-sky-300" />
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:py-10">{children}</main>

      <footer className="max-w-5xl mx-auto px-4 py-6 border-t border-amber-700/15 dark:border-slate-800 text-xs gta-muted flex flex-wrap items-center justify-between gap-2">
        <span>
          {PROFILE.name} · {PROFILE.hometown} · Made with ❤️
        </span>
        <Link href="/resume" className="text-amber-700 dark:text-amber-300 hover:underline font-medium">
          View Printable CV →
        </Link>
      </footer>
    </div>
  );
}
