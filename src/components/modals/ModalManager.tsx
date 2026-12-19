"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  FileText,
  Gamepad2,
  GraduationCap,
  Heart,
  Mail,
  MapPin,
  Printer,
  Rocket,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  EXPERIENCE,
  EXPLORABLE_ZONE_IDS,
  PROFILE,
  SIDE_PROJECTS,
  SKILL_CATEGORIES,
  ZONES,
  ZONE_MAP,
  type ZoneId,
} from "@/data/portfolio";
import { useGameStore } from "@/store/useGameStore";
import AboutSection from "@/components/sections/AboutSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import HobbiesSection from "@/components/sections/HobbiesSection";
import ContactSection from "@/components/sections/ContactSection";
import { SkillChip } from "@/components/ui/SkillLogo";
import RagSimulator from "@/components/modals/demos/RagSimulator";
import CqrsRace from "@/components/modals/demos/CqrsRace";
import MiniGamesHub from "@/components/modals/demos/MiniGamesHub";

function ModalFrame({
  title,
  subtitle,
  accent,
  pageHref,
  onClose,
  wide = false,
  isPrintCv = false,
  children,
}: {
  title: string;
  subtitle?: string;
  accent?: string;
  pageHref?: string;
  onClose: () => void;
  wide?: boolean;
  isPrintCv?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5 ${
        isPrintCv ? "print-cv-dialog" : "no-print"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`gta-panel-sm w-full ${
          wide ? "max-w-4xl" : "max-w-2xl"
        } max-h-[90dvh] flex flex-col overflow-hidden ${isPrintCv ? "print-cv-card" : ""}`}
        style={{
          backgroundColor: "var(--hud-bg-solid)",
          borderColor: accent || "var(--hud-border)",
        }}
      >
        <div
          className="no-print px-4 py-3 border-b border-[var(--hud-divider)] flex items-start justify-between gap-3 shrink-0"
          style={{
            background: accent
              ? `linear-gradient(90deg, ${accent}22, transparent)`
              : undefined,
          }}
        >
          <div className="min-w-0">
            <h2 className="font-pixel text-xs sm:text-sm gta-title leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[11px] sm:text-xs gta-muted mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {pageHref && (
              <Link
                href={pageHref}
                className="px-2 py-1 rounded border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-[10px] font-medium flex items-center gap-1"
                title="Open as full standalone page"
              >
                <ExternalLink className="w-3 h-3" />
                <span className="hidden sm:inline">Full Page</span>
              </Link>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="p-1.5 rounded hover:bg-stone-500/15 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto custom-scroll flex-1 select-text">
          {children}
        </div>
      </div>
    </div>
  );
}

function ZoneContent({ zoneId }: { zoneId: ZoneId }) {
  const openModal = useGameStore((s) => s.openModal);
  const [skillFilter, setSkillFilter] = useState<string>("all");
  const zone = ZONE_MAP[zoneId];

  if (zoneId === "hub") {
    return <AboutSection />;
  }

  if (zoneId === "contact") {
    return <ContactSection onOpenCv={() => openModal({ type: "cv" })} />;
  }

  if (zoneId === "projects") {
    return <ProjectsSection />;
  }

  if (zoneId === "hobbies") {
    return <HobbiesSection />;
  }

  if (zoneId === "arcade") {
    return <MiniGamesHub />;
  }

  if (zoneId === "work") {
    return (
      <div className="space-y-4">
        {(["sephora", "dashclicks", "resourceplan"] as const).map((k) => (
          <ExperienceCard key={k} expKey={k} />
        ))}
        <div className="flex items-center gap-2 pt-2">
          <div className="h-px flex-1 bg-[var(--hud-divider)]" />
          <span className="font-mono-code text-[10px] uppercase tracking-wider opacity-60">
            Earlier Roles (2021–2024)
          </span>
          <div className="h-px flex-1 bg-[var(--hud-divider)]" />
        </div>
        {(["zeltalabs", "demons"] as const).map((k) => (
          <ExperienceCard key={k} expKey={k} />
        ))}
      </div>
    );
  }

  if (zoneId === "skills") {
    const visible =
      skillFilter === "all"
        ? SKILL_CATEGORIES
        : SKILL_CATEGORIES.filter((c) => c.id === skillFilter);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSkillFilter("all")}
            className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
              skillFilter === "all"
                ? "bg-sky-500 text-white border-sky-600 font-semibold"
                : "border-stone-400/35 dark:border-slate-700"
            }`}
          >
            All 9 Domains
          </button>
          {SKILL_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSkillFilter(c.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
                skillFilter === c.id
                  ? "bg-amber-500 text-stone-950 border-amber-600 font-semibold"
                  : "border-stone-400/35 dark:border-slate-700"
              }`}
            >
              {c.shortLabel}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {visible.map((cat) => (
            <div
              key={cat.id}
              className="rounded-lg border border-stone-400/30 dark:border-slate-700 bg-white/60 dark:bg-slate-900/65 p-3.5 space-y-2"
              style={{ borderTopWidth: 3, borderTopColor: cat.color }}
            >
              <h3 className="font-pixel text-[10px]" style={{ color: cat.color }}>
                {cat.label}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {cat.items.map((item) => (
                  <SkillChip key={item} name={item} accent={cat.color} size="sm" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (zoneId === "education") {
    return <EducationCard />;
  }

  return <AboutSection />;
}

function EducationCard() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-pixel text-[11px]">
          <GraduationCap className="w-4 h-4" />
          {PROFILE.education.period}
        </div>
        <h3 className="text-base font-bold">{PROFILE.education.degree}</h3>
        <p className="text-sm opacity-90">{PROFILE.education.institution}</p>
        <p className="text-xs gta-muted flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" /> {PROFILE.education.location}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PROFILE.education.highlights.map((h) => (
          <span
            key={h}
            className="text-xs px-3 py-1.5 rounded-lg border border-rose-500/25 bg-rose-500/5"
          >
            {h}
          </span>
        ))}
      </div>
    </div>
  );
}

function ExperienceCard({
  expKey,
  showDemos = false,
}: {
  expKey: "sephora" | "dashclicks" | "resourceplan" | "zeltalabs" | "demons";
  showDemos?: boolean;
}) {
  const exp = EXPERIENCE[expKey];
  const accentMap = {
    sephora: "#f472b6",
    dashclicks: "#a78bfa",
    resourceplan: "#fb923c",
    zeltalabs: "#34d399",
    demons: "#2dd4bf",
  };
  const accent = accentMap[expKey];
  return (
    <div className="space-y-3 rounded-xl border border-stone-400/25 dark:border-slate-700 bg-white/40 dark:bg-slate-900/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--hud-divider)]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg font-bold">{exp.company}</span>
            <span
              className="font-pixel text-[9px] px-1.5 py-0.5 rounded text-slate-950 font-bold"
              style={{ backgroundColor: accent }}
            >
              {exp.badge}
            </span>
          </div>
          <p className="text-xs font-medium opacity-85">
            {exp.role} · {exp.location}
          </p>
          {exp.subtitle && (
            <p className="text-[11px] font-mono-code opacity-70 mt-0.5">
              {exp.subtitle}
            </p>
          )}
        </div>
        <span className="font-mono-code text-xs px-2 py-1 rounded bg-stone-500/10 dark:bg-slate-800 border border-stone-500/20">
          {exp.period}
        </span>
      </div>

      <div className="space-y-1.5">
        {exp.highlights.map((h, i) => (
          <div
            key={i}
            className="rounded-lg border border-stone-400/25 dark:border-slate-700 bg-white/50 dark:bg-slate-900/60 px-3 py-2 flex items-center justify-between gap-3"
          >
            <div className="text-xs">
              {h.label && <strong className="mr-1.5">{h.label}:</strong>}
              <span className="opacity-85">{h.text}</span>
            </div>
            {h.metric && (
              <span
                className="shrink-0 font-mono-code text-[10px] font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: `${accent}25`, color: accent }}
              >
                {h.metric}
              </span>
            )}
          </div>
        ))}
      </div>

      {showDemos && expKey === "dashclicks" && <RagSimulator />}
      {showDemos && expKey === "zeltalabs" && <CqrsRace />}

      {showDemos && expKey === "resourceplan" && (
        <div className="rounded-lg border border-orange-500/35 bg-orange-500/5 p-3.5 text-xs space-y-2">
          <div className="font-pixel text-[10px] text-orange-700 dark:text-orange-300">
            VAPI AI VOICE AGENT PIPELINE · RESOURCEPLAN
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono-code text-[10px]">
            {["Deepgram (STT)", "→", "OpenAI / Azure (LLM)", "→", "Eleven Labs (TTS)", "→", "Vapi"].map(
              (step, i) => (
                <span
                  key={i}
                  className={
                    step === "→"
                      ? "opacity-50"
                      : "px-2 py-1 rounded bg-orange-500/15 border border-orange-500/35"
                  }
                >
                  {step}
                </span>
              )
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 pt-1">
        {exp.tech.map((t) => (
          <SkillChip key={t} name={t} accent={accent} size="xs" />
        ))}
      </div>
    </div>
  );
}

function ClassicCVContent() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--hud-divider)]">
        <div>
          <h2 className="text-2xl font-bold">{PROFILE.name}</h2>
          <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
            {PROFILE.title} · {PROFILE.hometown}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono-code opacity-85">
            <a href={`mailto:${PROFILE.email}`} className="hover:underline">{PROFILE.email}</a>
            <a href={PROFILE.phoneHref} className="hover:underline">{PROFILE.phone}</a>
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:underline">{PROFILE.githubHandle}</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">LinkedIn</a>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-[9px] flex items-center gap-1.5 cursor-pointer print:hidden"
        >
          <Printer className="w-3.5 h-3.5" />
          PRINT / SAVE PDF
        </button>
      </div>

      <section className="space-y-1.5">
        <h3 className="font-pixel text-[10px] gta-title">PROFESSIONAL SUMMARY</h3>
        <p className="text-xs sm:text-sm leading-relaxed opacity-90">{PROFILE.summary}</p>
      </section>

      <section className="space-y-3">
        <h3 className="font-pixel text-[10px] gta-title">EXPERIENCE</h3>
        {(["sephora", "dashclicks", "resourceplan", "zeltalabs", "demons"] as const).map((k) => {
          const e = EXPERIENCE[k];
          return (
            <div
              key={k}
              className="rounded-lg border border-stone-400/30 dark:border-slate-700 p-3.5 space-y-1.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-bold text-sm">{e.role}</span>
                  <span className="opacity-70 text-xs"> · {e.company}</span>
                </div>
                <span className="font-mono-code text-[11px] opacity-75">{e.period}</span>
              </div>
              <p className="text-[11px] opacity-75">{e.location}</p>
              <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed opacity-90">
                {e.highlights.map((h, i) => (
                  <li key={i}>
                    {h.label && <strong>{h.label}: </strong>}
                    {h.text}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <section className="space-y-2.5">
        <h3 className="font-pixel text-[10px] gta-title">SKILLS</h3>
        <div className="space-y-2.5">
          {SKILL_CATEGORIES.map((c) => (
            <div key={c.id} className="space-y-1">
              <div className="text-[11px] font-semibold" style={{ color: c.color }}>
                {c.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {c.items.map((item) => (
                  <SkillChip key={item} name={item} accent={c.color} size="xs" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-1">
        <h3 className="font-pixel text-[10px] gta-title">EDUCATION</h3>
        <p className="text-xs sm:text-sm">
          <strong>{PROFILE.education.degree}</strong> — {PROFILE.education.institution},{" "}
          {PROFILE.education.location} ({PROFILE.education.period})
        </p>
      </section>
    </div>
  );
}

export default function ModalManager() {
  const modal = useGameStore((s) => s.modal);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const discoveredZones = useGameStore((s) => s.discoveredZones);

  // Global keyboard shortcuts (M map, C cv, Esc close)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      if (inInput) return;
      if (e.key.toLowerCase() === "m") {
        openModal(modal?.type === "map" ? null : { type: "map" });
      } else if (e.key.toLowerCase() === "c") {
        openModal(modal?.type === "cv" ? null : { type: "cv" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeModal, modal, openModal]);

  if (!modal) return null;

  if (modal.type === "zone") {
    const zone = ZONE_MAP[modal.zoneId];
    return (
      <ModalFrame
        title={zone.title}
        subtitle={zone.subtitle}
        accent={zone.accent}
        pageHref={
          zone.id === "hub" ? "/about" : zone.id === "contact" ? "/contact" : undefined
        }
        onClose={closeModal}
        wide={zone.id === "skills" || zone.id === "hub" || zone.id === "contact"}
      >
        <ZoneContent zoneId={zone.id} />
      </ModalFrame>
    );
  }

  if (modal.type === "experience") {
    const exp = EXPERIENCE[modal.key];
    return (
      <ModalFrame title={`${exp.company} · ${exp.role}`} subtitle={exp.period} accent="#a78bfa" onClose={closeModal} wide>
        <ExperienceCard expKey={modal.key} showDemos />
      </ModalFrame>
    );
  }

  if (modal.type === "skill") {
    const cat = SKILL_CATEGORIES.find((c) => c.id === modal.categoryId) ?? SKILL_CATEGORIES[0];
    return (
      <ModalFrame title={cat.label.toUpperCase()} subtitle="Interactive terminal inside Skills Lab" accent={cat.color} onClose={closeModal}>
        <div className="flex flex-wrap gap-2">
          {cat.items.map((item) => (
            <SkillChip key={item} name={item} accent={cat.color} size="md" />
          ))}
        </div>
      </ModalFrame>
    );
  }

  if (modal.type === "project") {
    const proj = SIDE_PROJECTS.find((p) => p.id === modal.projectId) ?? SIDE_PROJECTS[0];
    return (
      <ModalFrame title={proj.title} subtitle={proj.tagline} accent="#38bdf8" pageHref="/projects" onClose={closeModal}>
        <div className="space-y-3 text-sm leading-relaxed">
          <p>{proj.description}</p>
          {proj.highlight && (
            <div className="text-xs font-mono-code text-emerald-600 dark:text-emerald-300">✦ {proj.highlight}</div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {proj.tech.map((t) => (
              <SkillChip key={t} name={t} size="sm" />
            ))}
          </div>
          {proj.link && (
            <a href={proj.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:underline">
              View on GitHub <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </ModalFrame>
    );
  }

  if (modal.type === "rag") {
    return (
      <ModalFrame title="RAG PIPELINE SIMULATOR · DASHCLICKS" subtitle="Multi-node RAG pipeline built at DashClicks" accent="#8b5cf6" onClose={closeModal} wide>
        <RagSimulator />
      </ModalFrame>
    );
  }

  if (modal.type === "cqrs") {
    return (
      <ModalFrame title="CQRS + ELASTICSEARCH · UNTRADE (ZELTALABS)" subtitle="5s → 200ms latency visualizer for UnTrade" accent="#10b981" onClose={closeModal} wide>
        <CqrsRace />
      </ModalFrame>
    );
  }

  if (modal.type === "arcade") {
    return (
      <ModalFrame title="KETAN CITY · MINI GAMES ARCADE" subtitle="Play Bug Squasher, Kafka Packet Catch & AI Stack Match" accent="#f472b6" onClose={closeModal} wide>
        <MiniGamesHub initialTab={modal.tab} />
      </ModalFrame>
    );
  }

  if (modal.type === "education") {
    return (
      <ModalFrame title="EDUCATION · LNMIIT" subtitle={PROFILE.education.period} accent="#ef4444" onClose={closeModal}>
        <EducationCard />
      </ModalFrame>
    );
  }

  if (modal.type === "funfacts") {
    return (
      <ModalFrame title="FUN FACTS & TRIVIA" subtitle="Quick notes beyond the CV" accent="#fbbf24" pageHref="/hobbies" onClose={closeModal}>
        <ul className="space-y-2.5 text-sm leading-relaxed">
          {PROFILE.funFacts.map((f, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="font-pixel text-[10px] w-6 h-6 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </ModalFrame>
    );
  }

  if (modal.type === "cv") {
    return (
      <ModalFrame
        title="KETAN JAKHAR · FULL RÉSUMÉ (CV)"
        subtitle="Printable & downloadable overview — zero walking required"
        accent="#10b981"
        onClose={closeModal}
        wide
        isPrintCv
      >
        <ClassicCVContent />
      </ModalFrame>
    );
  }

  if (modal.type === "about") {
    return (
      <ModalFrame
        title="ABOUT KETAN · CHITTORGARH TO AI"
        subtitle={PROFILE.tagline}
        accent="#f59e0b"
        pageHref="/about"
        onClose={closeModal}
        wide
      >
        <AboutSection />
      </ModalFrame>
    );
  }

  if (modal.type === "projects") {
    return (
      <ModalFrame
        title="SIDE PROJECTS & EXPERIMENTS"
        subtitle="Open builds, AI agent blueprints & tools"
        accent="#38bdf8"
        pageHref="/projects"
        onClose={closeModal}
        wide
      >
        <ProjectsSection />
      </ModalFrame>
    );
  }

  if (modal.type === "hobbies") {
    return (
      <ModalFrame
        title="HOBBIES & FUN FACTS"
        subtitle="Life beyond terminals & microservices"
        accent="#f97316"
        pageHref="/hobbies"
        onClose={closeModal}
        wide
      >
        <HobbiesSection />
      </ModalFrame>
    );
  }

  if (modal.type === "contact") {
    return (
      <ModalFrame
        title="CHAI & COFFEE LOUNGE · CONTACT"
        subtitle={PROFILE.availability}
        accent="#10b981"
        pageHref="/contact"
        onClose={closeModal}
        wide
      >
        <ContactSection onOpenCv={() => openModal({ type: "cv" })} />
      </ModalFrame>
    );
  }

  if (modal.type === "stats") {
    return (
      <ModalFrame
        title="PRODUCTION IMPACT SCOREBOARD"
        subtitle="Verified numbers across Ketan's CV"
        accent="#10b981"
        onClose={closeModal}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PROFILE.tickerMetrics.map((m) => (
            <div
              key={`${m.company}-${m.label}`}
              className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-center"
            >
              <div className="font-pixel text-base gta-cash">{m.value}</div>
              <div className="text-[10px] font-mono-code opacity-85 mt-1">{m.label}</div>
              <div className="text-[9.5px] font-mono-code font-semibold text-amber-700 dark:text-amber-300 mt-1">
                {m.company}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] gta-muted font-mono-code">
          {discoveredZones.length}/{EXPLORABLE_ZONE_IDS.length} buildings explored · Keys 0–7 to warp
        </p>
      </ModalFrame>
    );
  }

  if (modal.type === "map") {
    return (
      <ModalFrame
        title="KETAN CITY · FAST TRAVEL MAP"
        subtitle="Click any building to warp straight to its door (keys 0–7)"
        accent="#38bdf8"
        onClose={closeModal}
        wide
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ZONES.map((z) => {
            const visited = discoveredZones.includes(z.id) || z.id === "hub";
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => teleportTo(z.id, true)}
                className="text-left rounded-lg border border-stone-400/35 dark:border-slate-700 hover:border-amber-500/80 bg-white/55 dark:bg-slate-900/65 p-3 transition cursor-pointer flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-[9px] gta-title">
                    [{z.hotkey}] {z.shortName}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      visited ? "bg-emerald-500" : "bg-orange-500 animate-pulse"
                    }`}
                  />
                </div>
                <div className="text-xs font-semibold">{z.title}</div>
                <div className="text-[11px] gta-muted">{z.headlineMetric}</div>
              </button>
            );
          })}
        </div>
      </ModalFrame>
    );
  }

  if (modal.type === "npc") {
    const npc = modal.npc;
    return (
      <ModalFrame
        title={`${npc.name} · ${npc.role}`}
        accent={npc.color}
        onClose={closeModal}
      >
        <div className="space-y-3">
          <p className="font-pixel text-xs text-amber-700 dark:text-amber-300">
            &ldquo;{npc.greeting}&rdquo;
          </p>
          <div className="space-y-2 text-xs sm:text-sm leading-relaxed opacity-90">
            {npc.lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          {npc.linkedZoneId && (
            <button
              type="button"
              onClick={() => openModal({ type: "zone", zoneId: npc.linkedZoneId! })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-pixel text-[9px] cursor-pointer"
            >
              OPEN {ZONE_MAP[npc.linkedZoneId].shortName} INFO
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </ModalFrame>
    );
  }

  // Quick Menu (direct gateway to all pages beyond the CV + game actions)
  const navCards = [
    { label: "About & Bio", desc: "Story, Chittorgarh roots & principles", icon: User, href: "/about", action: () => openModal({ type: "about" }), color: "#f59e0b" },
    { label: "Side Projects", desc: "AI agents, RAG tools & lab builds", icon: Rocket, href: "/projects", action: () => openModal({ type: "projects" }), color: "#38bdf8" },
    { label: "Hobbies & Fun Facts", desc: "Heritage, gaming, chai & life", icon: Heart, href: "/hobbies", action: () => openModal({ type: "hobbies" }), color: "#f97316" },
    { label: "Contact & Hire", desc: "Email, WhatsApp, form & links", icon: Mail, href: "/contact", action: () => openModal({ type: "contact" }), color: "#10b981" },
    { label: "Full Résumé (CV)", desc: "Printable scannable CV", icon: FileText, action: () => openModal({ type: "cv" }), color: "#22c55e" },
    { label: "Mini Games Arcade", desc: "Bug Squasher, Kafka Catch & Stack Match", icon: Gamepad2, action: () => openModal({ type: "arcade" }), color: "#f472b6" },
    { label: "Fast Travel Map", desc: "Jump to any of 8 buildings", icon: Compass, action: () => openModal({ type: "map" }), color: "#a78bfa" },
  ];

  return (
    <ModalFrame
      title="KETAN CITY · MENU"
      subtitle="Explore the city or jump straight to any page"
      accent="#38bdf8"
      onClose={closeModal}
      wide
    >
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {navCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-stone-400/35 dark:border-slate-700 bg-white/55 dark:bg-slate-900/65 p-3.5 flex flex-col gap-2"
            >
              <button
                type="button"
                onClick={item.action}
                className="text-left flex items-start gap-2.5 cursor-pointer group"
              >
                <span
                  className="p-2 rounded-lg shrink-0"
                  style={{ backgroundColor: `${item.color}22`, color: item.color }}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div>
                  <div className="font-pixel text-[10px] group-hover:underline">
                    {item.label}
                  </div>
                  <p className="text-[11px] gta-muted mt-0.5">{item.desc}</p>
                </div>
              </button>
              {item.href && (
                <Link
                  href={item.href}
                  className="text-[10px] font-mono-code text-amber-700 dark:text-amber-300 hover:underline flex items-center gap-1 pt-1 border-t border-[var(--hud-divider)]"
                >
                  <Sparkles className="w-3 h-3" /> Open {item.href} page
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </ModalFrame>
  );
}
