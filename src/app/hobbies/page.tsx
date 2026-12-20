import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import HobbiesSection from "@/components/sections/HobbiesSection";
import { buildBreadcrumbData, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Hobbies",
  description:
    "Ketan Jakhar's interests include music, cricket, mountain travel, movies, anime, PlayStation, and arcade games.",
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
