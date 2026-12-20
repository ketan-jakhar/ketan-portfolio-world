import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import SkillsSection from "@/components/sections/SkillsSection";
import { buildBreadcrumbData, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Skills",
  description: "Ketan Jakhar's engineering skills across languages, full-stack development, AI, data, and cloud.",
  path: "/skills",
  keywords: ["Engineering Skills", "Fullstack", "AI", "Cloud"],
});

export default function SkillsPage() {
  return (
    <PageShell activeHref="/skills">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbData("Skills", "/skills")) }}
      />
      <SkillsSection />
    </PageShell>
  );
}
