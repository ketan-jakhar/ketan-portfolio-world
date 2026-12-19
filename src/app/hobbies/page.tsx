import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import HobbiesSection from "@/components/sections/HobbiesSection";
import { buildBreadcrumbData, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Hobbies & Fun Facts",
  description:
    "Beyond engineering — Ketan Jakhar's interests, Chittorgarh roots, travel, games, reading, and casual arcade mini-games.",
  path: "/hobbies",
  keywords: ["Chittorgarh", "Hobbies", "Fun Facts", "Arcade Games"],
});

export default function HobbiesPage() {
  const breadcrumb = buildBreadcrumbData("Hobbies", "/hobbies");
  return (
    <PageShell activeHref="/hobbies">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <HobbiesSection />
    </PageShell>
  );
}
