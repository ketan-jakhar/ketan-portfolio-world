import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import AboutSection from "@/components/sections/AboutSection";
import { buildBreadcrumbData, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "Ketan Jakhar is a Fullstack AI Engineer at Sephora based in Chittorgarh, India. Services, achievements, career timeline, and tools across backend, automation, and product UI.",
  path: "/about",
  keywords: ["Resume", "Skills", "Career", "DashClicks", "ResourcePlan", "UnTrade", "ZeltaLabs"],
});

export default function AboutPage() {
  const breadcrumb = buildBreadcrumbData("About", "/about");
  return (
    <PageShell activeHref="/about">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <AboutSection />
    </PageShell>
  );
}
