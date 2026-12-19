"use client";

import { useState } from "react";
import { ArrowUpRight, Code2, Github, Sparkles } from "lucide-react";
import { SkillChip } from "@/components/ui/SkillLogo";
import { PROFILE, SIDE_PROJECTS, type SideProject } from "@/data/portfolio";

const FILTERS = ["All", "AI Agents", "RAG & Tools", "Full-Stack", "Developer Experience"] as const;

const STATUS_STYLES: Record<SideProject["status"], string> = {
  LIVE: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40",
  ACTIVE: "bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/40",
  "OPEN SOURCE": "bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-500/40",
  CONCEPT: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40",
};

export default function ProjectsSection() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const visible =
    filter === "All"
      ? SIDE_PROJECTS
      : SIDE_PROJECTS.filter((p) => p.category === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-base sm:text-lg gta-title">
            PROJECTS &amp; BUILDS
          </h2>
          <p className="text-xs gta-muted mt-0.5">
            AI agents, RAG tools &amp; interactive web builds.
          </p>
        </div>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-slate-800 hover:bg-stone-700 dark:hover:bg-slate-700 text-white text-xs font-medium transition"
        >
          <Github className="w-3.5 h-3.5" />
          GitHub Profile
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
              filter === f
                ? "bg-amber-500 text-stone-950 border-amber-600 font-semibold"
                : "border-stone-400/35 dark:border-slate-700 hover:border-amber-500/70"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        {visible.map((project) => (
          <article
            key={project.id}
            className="rounded-xl border border-stone-400/35 dark:border-slate-700 bg-white/60 dark:bg-slate-900/65 p-4 flex flex-col gap-2.5 hover:border-amber-500/60 transition"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Code2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <h3 className="font-pixel text-[11px] sm:text-xs leading-snug">
                  {project.title}
                </h3>
              </div>
              <span
                className={`shrink-0 font-pixel text-[8px] px-1.5 py-0.5 rounded border ${STATUS_STYLES[project.status]}`}
              >
                {project.status}
              </span>
            </div>

            <p className="text-xs font-medium text-sky-700 dark:text-sky-300">
              {project.tagline}
            </p>
            <p className="text-[11px] opacity-80 flex-1">
              {project.description}
            </p>

            {project.highlight && (
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono-code text-emerald-700 dark:text-emerald-300">
                <Sparkles className="w-3 h-3 shrink-0" />
                {project.highlight}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {project.tech.map((t) => (
                <SkillChip key={t} name={t} size="xs" />
              ))}
            </div>

            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline"
              >
                View on GitHub <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
