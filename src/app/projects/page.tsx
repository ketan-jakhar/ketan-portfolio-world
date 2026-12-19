import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import ProjectsSection from "@/components/sections/ProjectsSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects & AI Agent Builds",
  description:
    "Explore AI projects and agent builds by Ketan Jakhar — interactive Ketan City portfolio, Jira bug-triage AI agent, self-syncing RAG documentation engine, and multi-provider voice AI router.",
  path: "/projects",
  keywords: ["AI Projects", "Jira Bug Triage Agent", "RAG Documentation", "Voice AI", "Open Source"],
});

export default function ProjectsPage() {
  return (
    <PageShell activeHref="/projects">
      <ProjectsSection />
    </PageShell>
  );
}
