import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import AboutSection from "@/components/sections/AboutSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About — AI Engineer & Builder",
  description:
    "About Ketan Jakhar — Fullstack AI Engineer at SEPHORA specializing in autonomous AI agents, RAG pipelines, LangGraph, MCP, and full-stack AI apps. View skills, career timeline, and impact.",
  path: "/about",
  keywords: ["Resume", "Skills", "Career Timeline", "DashClicks", "ResourcePlan", "UnTrade", "ZeltaLabs"],
});

export default function AboutPage() {
  return (
    <PageShell activeHref="/about">
      <AboutSection />
    </PageShell>
  );
}
