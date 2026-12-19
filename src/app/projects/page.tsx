import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import ProjectsSection from "@/components/sections/ProjectsSection";
import { buildBreadcrumbData, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects",
  description:
    "Selected software projects by Ketan Jakhar, including this interactive walkable portfolio, internal workflow automation, docs search, and voice routing tools.",
  path: "/projects",
  keywords: ["Software Projects", "Portfolio", "Automation", "Next.js", "TypeScript", "Python"],
});

export default function ProjectsPage() {
  const breadcrumb = buildBreadcrumbData("Projects", "/projects");
  return (
    <PageShell activeHref="/projects">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <ProjectsSection />
    </PageShell>
  );
}
