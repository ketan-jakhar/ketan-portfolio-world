"use client";

import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  Bot,
  Briefcase,
  Building2,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  MapPin,
  Mic,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { SkillChip } from "@/components/ui/SkillLogo";
import { EXPERIENCE, PROFILE } from "@/data/portfolio";

const HERO_STATS = [
  { value: "AI Agents", label: "PRIMARY FOCUS", icon: Bot, color: "text-pink-600 dark:text-pink-400" },
  { value: "AI Apps", label: "END-TO-END", icon: Sparkles, color: "text-sky-600 dark:text-sky-400" },
  { value: "5+ yrs", label: "EXPERIENCE", icon: Briefcase, color: "text-emerald-600 dark:text-emerald-400" },
  { value: "9", label: "TECH DOMAINS", icon: Layers, color: "text-violet-600 dark:text-violet-400" },
];

const FEATURED_SKILLS = [
  "Autonomous Agents",
  "RAG",
  "MCP",
  "LangGraph",
  "LangChain",
  "TypeScript",
  "Python",
  "React.js",
  "Node.js",
  "Next.js",
  "FastAPI",
  "Claude Code",
  "GitHub Copilot",
  "Google AntiGravity",
  "Qdrant",
  "Docker",
  "AWS",
  "GCP",
  "Kubernetes",
];

// Latest-first so recruiters immediately see current AI work
const JOURNEY: {
  key: keyof typeof EXPERIENCE;
  year: string;
  company: string;
  roleShort: string;
  tag: string;
  accent: string;
  primary?: boolean;
}[] = [
  { key: "sephora", year: "NOW", company: "SEPHORA", roleShort: "Fullstack AI Engineer", tag: "AI Agents", accent: "#f472b6", primary: true },
  { key: "dashclicks", year: "2025", company: "DashClicks", roleShort: "AI Integrations", tag: "RAG · 95%", accent: "#a78bfa", primary: true },
  { key: "resourceplan", year: "2024", company: "ResourcePlan", roleShort: "Lead Backend", tag: "Voice AI · +80%", accent: "#fb923c" },
  { key: "zeltalabs", year: "2022–24", company: "ZeltaLabs", roleShort: "UnTrade (Earlier)", tag: "$4M+ · 600x", accent: "#34d399" },
  { key: "demons", year: "2021–22", company: "DeMons", roleShort: "Backend (Earlier)", tag: "Web3 · NFT", accent: "#2dd4bf" },
];

const INDUSTRIES = [
  { label: "E-Commerce", icon: ShoppingBag, color: "#f472b6" },
  { label: "B2B SaaS", icon: Layers, color: "#a78bfa" },
  { label: "Media & Voice AI", icon: Mic, color: "#fb923c" },
  { label: "Fintech", icon: TrendingUp, color: "#34d399" },
  { label: "Web3", icon: Blocks, color: "#2dd4bf" },
];

export default function AboutSection() {
  const latestMetrics = PROFILE.tickerMetrics.slice(0, 5);
  const earlierMetrics = PROFILE.tickerMetrics.slice(5);

  return (
    <div className="space-y-4">
      {/* Compact Visual Identity Hero — AI Engineer & Builder */}
      <div className="rounded-xl border border-pink-500/40 bg-gradient-to-br from-pink-500/12 via-sky-500/10 to-amber-500/10 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pink-500/15 border border-pink-500/40 text-pink-800 dark:text-pink-300 font-pixel text-[9px]">
              NOW @ {PROFILE.currentCompany}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 font-pixel text-[9px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {PROFILE.availability}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs gta-muted">
            <MapPin className="w-3.5 h-3.5 text-orange-500" />
            {PROFILE.shortLocation}
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-pixel text-lg sm:text-xl gta-title">{PROFILE.name}</h2>
            <p className="text-xs sm:text-sm font-medium mt-0.5 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              AI Engineer &amp; Builder · Creating AI Agents &amp; AI-Based Apps
            </p>
          </div>
          <span className="text-[10px] font-mono-code px-2 py-1 rounded-md bg-white/60 dark:bg-slate-900/70 border border-stone-400/25 dark:border-slate-700">
            Not full-time · Consulting &amp; Freelance
          </span>
        </div>

        {/* 4-Stat Visual Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {HERO_STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-lg border border-stone-400/25 dark:border-slate-700/80 bg-white/65 dark:bg-slate-900/70 px-3 py-2.5 flex items-center gap-2.5"
              >
                <Icon className={`w-4 h-4 shrink-0 ${stat.color}`} />
                <div>
                  <div className="font-pixel text-xs sm:text-sm leading-tight">{stat.value}</div>
                  <div className="text-[9px] font-mono-code opacity-75">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Tech Stack Logo Showcase */}
      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] gta-title">
            <Building2 className="w-3.5 h-3.5 text-sky-500" />
            CORE AI &amp; TECH STACK
          </span>
          <span className="text-[9.5px] font-mono-code opacity-70">Building anything with AI</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FEATURED_SKILLS.map((skill) => (
            <SkillChip key={skill} name={skill} size="sm" />
          ))}
        </div>
      </div>

      {/* Latest-First Career Timeline */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 font-pixel text-[10px] gta-title">
          <Briefcase className="w-3.5 h-3.5 text-pink-500" />
          LATEST FIRST · EXPERIENCE
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {JOURNEY.map((step) => (
            <div
              key={step.key}
              className={`rounded-lg border p-2.5 flex flex-col gap-1 ${
                step.primary
                  ? "border-stone-400/40 dark:border-slate-600 bg-white/75 dark:bg-slate-900/80 shadow-sm"
                  : "border-stone-400/25 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 opacity-80"
              }`}
              style={{ borderTopWidth: 3, borderTopColor: step.accent }}
            >
              <span
                className="font-mono-code text-[9px] font-bold"
                style={{ color: step.accent }}
              >
                {step.year}
              </span>
              <span className="font-pixel text-[10px] leading-tight">{step.company}</span>
              <span className="text-[10px] opacity-75 leading-tight">{step.roleShort}</span>
              <span
                className="mt-1 self-start font-mono-code text-[9px] font-semibold px-1.5 py-0.5 rounded"
                style={{ backgroundColor: `${step.accent}22`, color: step.accent }}
              >
                {step.tag}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Industries Visual Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-pixel text-[9px] gta-muted mr-1">SHIPPED IN:</span>
        {INDUSTRIES.map((ind) => {
          const Icon = ind.icon;
          return (
            <span
              key={ind.label}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border border-stone-400/30 dark:border-slate-700 bg-white/55 dark:bg-slate-900/65"
            >
              <Icon className="w-3.5 h-3.5" style={{ color: ind.color }} />
              {ind.label}
            </span>
          );
        })}
      </div>

      {/* Latest AI Impact Scoreboard */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 font-pixel text-[10px] gta-title">
          <Compass className="w-3.5 h-3.5 text-emerald-500" />
          RECENT AI IMPACT
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {latestMetrics.map((m) => (
            <div
              key={`${m.company}-${m.label}`}
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-center"
            >
              <div className="font-pixel text-sm sm:text-base gta-cash">{m.value}</div>
              <div className="text-[9px] font-mono-code opacity-85 mt-0.5">{m.label}</div>
              <div className="text-[8.5px] font-mono-code font-semibold text-amber-700 dark:text-amber-300 mt-0.5">
                {m.company}
              </div>
            </div>
          ))}
        </div>

        {/* Earlier engineering scale — compact secondary row */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono-code text-[9.5px] uppercase tracking-wider opacity-60">
            Earlier (UnTrade · ZeltaLabs):
          </span>
          {earlierMetrics.map((m) => (
            <span
              key={`${m.company}-${m.label}`}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-stone-400/25 dark:border-slate-700 bg-white/40 dark:bg-slate-900/45 text-[10px] font-mono-code opacity-80"
            >
              <strong className="text-emerald-700 dark:text-emerald-400">{m.value}</strong>
              <span className="opacity-75">{m.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Compact Focus, Education & Principles Grid */}
      <div className="grid sm:grid-cols-3 gap-2.5">
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/5 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 font-pixel text-[9px] text-sky-700 dark:text-sky-300">
            <Sparkles className="w-3.5 h-3.5" /> NOW
          </div>
          <div className="flex flex-col gap-1 text-[11px]">
            {PROFILE.nowFocus.map((item) => (
              <span key={item} className="opacity-90 leading-snug">• {item}</span>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 font-pixel text-[9px] text-amber-700 dark:text-amber-300">
            <ShieldCheck className="w-3.5 h-3.5" /> APPROACH
          </div>
          <div className="flex flex-wrap gap-1">
            {PROFILE.philosophy.map((p) => (
              <span
                key={p.title}
                title={p.desc}
                className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30"
              >
                {p.title}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-stone-400/25 dark:border-slate-700/80 bg-white/40 dark:bg-slate-900/40 p-3 space-y-1">
          <div className="flex items-center gap-1.5 font-pixel text-[9px] opacity-75">
            <GraduationCap className="w-3.5 h-3.5" /> EDUCATION
          </div>
          <div className="text-[11px] space-y-0.5 opacity-85">
            <p className="font-semibold">B.Tech CCE · LNMIIT</p>
            <p className="font-mono-code text-[10px] opacity-70">{PROFILE.education.period} · Rajasthan</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-pixel text-[10px] transition"
        >
          PROJECTS <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-[10px] transition"
        >
          CONSULTING &amp; FREELANCE <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
