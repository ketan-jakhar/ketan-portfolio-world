"use client";

import Link from "next/link";
import { ArrowRight, GraduationCap, MapPin } from "lucide-react";
import { SkillChip } from "@/components/ui/SkillLogo";
import { EXPERIENCE, PROFILE } from "@/data/portfolio";

const CORE_SKILLS = [
  "TypeScript",
  "Python",
  "React.js",
  "Node.js",
  "Next.js",
  "FastAPI",
  "LangGraph",
  "LangChain",
  "MCP",
  "RAG",
  "Qdrant",
  "Elasticsearch",
  "Apache Kafka",
  "Redis",
  "Docker",
  "AWS",
  "GCP",
  "Kubernetes",
];

const ROLES: (keyof typeof EXPERIENCE)[] = [
  "sephora",
  "dashclicks",
  "resourceplan",
  "zeltalabs",
  "demons",
];

export default function AboutSection() {
  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="rounded-xl border border-stone-300/70 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs gta-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-orange-500" />
            {PROFILE.shortLocation}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {PROFILE.availability}
          </span>
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-bold gta-title">{PROFILE.name}</h2>
          <p className="text-sm font-medium mt-0.5 opacity-85">
            {PROFILE.title}
          </p>
        </div>

        <p className="text-sm leading-relaxed opacity-85 max-w-2xl">
          {PROFILE.summary}
        </p>
      </div>

      {/* Work Timeline */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold gta-title">Experience</h3>
        <div className="space-y-2">
          {ROLES.map((key) => {
            const exp = EXPERIENCE[key];
            return (
              <div
                key={key}
                className="rounded-lg border border-stone-300/60 dark:border-slate-700/80 bg-white/55 dark:bg-slate-900/55 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-sm">{exp.company}</span>
                    <span className="text-xs opacity-75">{exp.role}</span>
                  </div>
                  <p className="text-xs opacity-80 mt-0.5">{exp.summary}</p>
                </div>
                <span className="text-[11px] font-mono-code opacity-65 shrink-0">
                  {exp.period}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tools */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold gta-title">Tools I use often</h3>
        <div className="flex flex-wrap gap-1.5">
          {CORE_SKILLS.map((skill) => (
            <SkillChip key={skill} name={skill} size="sm" />
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="rounded-lg border border-stone-300/60 dark:border-slate-700/80 bg-white/45 dark:bg-slate-900/45 px-4 py-3 flex items-start gap-3">
        <GraduationCap className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-0.5">
          <p className="font-semibold">{PROFILE.education.degree}</p>
          <p className="opacity-75">
            {PROFILE.education.institution} · {PROFILE.education.period}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition"
        >
          See projects <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
        >
          Get in touch <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
