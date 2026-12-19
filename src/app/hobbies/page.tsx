import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import HobbiesSection from "@/components/sections/HobbiesSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Hobbies & Fun Facts",
  description:
    "Beyond code — Ketan Jakhar's interests, Chittorgarh roots, AI agent experiments, open-world games, system design, and playable mini-games.",
  path: "/hobbies",
  keywords: ["Chittorgarh", "Hobbies", "Fun Facts", "Mini Games"],
});

export default function HobbiesPage() {
  return (
    <PageShell activeHref="/hobbies">
      <HobbiesSection />
    </PageShell>
  );
}
