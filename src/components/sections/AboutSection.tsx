"use client";

import Link from "next/link";
import { ArrowRight, Bot, CheckCircle2, GraduationCap, Layers3, MapPin, PanelsTopLeft, Server } from "lucide-react";
import { SkillChip } from "@/components/ui/SkillLogo";
import ExperiencePeriod from "@/components/ui/ExperiencePeriod";
import TotalExperience from "@/components/ui/TotalExperience";
import CompanyLogo from "@/components/ui/CompanyLogo";
import { EXPERIENCE, FEATURED_SKILLS, PROFILE } from "@/data/portfolio";

const SERVICE_STYLES = [
  { icon: Server, color: "text-sky-700 dark:text-sky-300", tint: "bg-sky-500/12 border-sky-500/25", glow: "from-sky-500/10" },
  { icon: Bot, color: "text-violet-700 dark:text-violet-300", tint: "bg-violet-500/12 border-violet-500/25", glow: "from-violet-500/10" },
  { icon: PanelsTopLeft, color: "text-rose-700 dark:text-rose-300", tint: "bg-rose-500/12 border-rose-500/25", glow: "from-rose-500/10" },
  { icon: Layers3, color: "text-emerald-700 dark:text-emerald-300", tint: "bg-emerald-500/12 border-emerald-500/25", glow: "from-emerald-500/10" },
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

      {/* Services / What I Can Help With */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold gta-title">What I can help with</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {PROFILE.services.map((service, index) => {
            const style = SERVICE_STYLES[index % SERVICE_STYLES.length];
            const Icon = style.icon;
            return (
            <div
              key={service.title}
              className={`flex items-start gap-3 rounded-xl border border-stone-300/60 dark:border-slate-700/80 bg-gradient-to-br ${style.glow} to-transparent bg-white/55 dark:bg-slate-900/55 p-4`}
            >
              <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${style.tint} ${style.color}`}>
                <Icon size={19} aria-hidden />
              </span>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold">{service.title}</h4>
                <p className="text-xs leading-relaxed opacity-80">{service.desc}</p>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      {/* Selected Achievements */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold gta-title">Selected achievements</h3>
        <ul className="space-y-2">
          {PROFILE.achievements.map((item) => (
            <li
              key={item}
              className="rounded-lg border border-stone-300/55 dark:border-slate-700/70 bg-white/45 dark:bg-slate-900/45 px-3.5 py-2.5 flex items-start gap-2.5 text-xs leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span className="opacity-90">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Experience */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold gta-title">Experience</h3>
          <TotalExperience />
        </div>
        <div className="space-y-2">
          {ROLES.map((key) => {
            const exp = EXPERIENCE[key];
            return (
              <div
                key={key}
                className="rounded-lg border border-stone-300/60 dark:border-slate-700/80 bg-white/55 dark:bg-slate-900/55 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CompanyLogo company={exp.company} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-sm">{exp.company}</span>
                      <span className="text-xs opacity-75">{exp.role}</span>
                    </div>
                    <p className="text-xs opacity-80 mt-0.5">{exp.summary}</p>
                  </div>
                </div>
                <ExperiencePeriod period={exp.period} chips />
              </div>
            );
          })}
        </div>
      </div>

      {/* Tools */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold gta-title">Tools I work with</h3>
        <div className="flex flex-wrap gap-1.5">
          {FEATURED_SKILLS.map((skill) => (
            <SkillChip key={skill} name={skill} size="sm" />
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="rounded-lg border border-stone-300/60 dark:border-slate-700/80 bg-white/45 dark:bg-slate-900/45 px-4 py-3 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <GraduationCap className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          Education
        </div>
        <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
          {[...PROFILE.educationHistory].reverse().map((ed) => (
            <div key={ed.id} className="space-y-0.5">
              <p className="font-semibold leading-snug">{ed.institution}</p>
              <p className="text-[11px] opacity-80">{ed.level}</p>
              <p className="text-[10.5px] opacity-65">{ed.location}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
        >
          Work with me <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition"
        >
          See projects <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
