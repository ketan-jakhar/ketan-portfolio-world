"use client";

import { useState } from "react";
import { Layers } from "lucide-react";
import { SkillChip } from "@/components/ui/SkillLogo";
import { SKILL_CATEGORIES } from "@/data/portfolio";

export default function SkillsSection() {
  const [filter, setFilter] = useState("all");
  const categories = filter === "all"
    ? SKILL_CATEGORIES
    : SKILL_CATEGORIES.filter((category) => category.id === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold gta-title">Skills</h1>
        <p className="text-sm gta-muted mt-1">
          The languages, frameworks, and tools I use to build software.
        </p>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Filter skills by category">
        {[{ id: "all", label: "All" }, ...SKILL_CATEGORIES].map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={filter === category.id}
            onClick={() => setFilter(category.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium border transition ${
              filter === category.id
                ? "bg-amber-500 border-amber-600 text-stone-950"
                : "border-stone-400/40 hover:border-amber-500 dark:border-slate-700"
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => (
          <section
            key={category.id}
            className="rounded-xl border border-stone-300/70 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 p-4 space-y-3"
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: `${category.color}25`, color: category.color }}>
                <Layers size={16} aria-hidden />
              </span>
              {category.label}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {category.items.map((item) => <SkillChip key={item} name={item} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
