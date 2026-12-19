import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import ContactSection from "@/components/sections/ContactSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact — AI Consulting & Freelance",
  description:
    "Get in touch with Ketan Jakhar for AI consulting, autonomous AI agent builds, RAG pipelines, and freelance engineering projects. Email, phone, WhatsApp, LinkedIn & GitHub.",
  path: "/contact",
  keywords: ["Hire AI Engineer", "AI Consulting India", "Freelance Developer", "Contact Ketan Jakhar"],
});

export default function ContactPage() {
  return (
    <PageShell activeHref="/contact">
      <ContactSection />
    </PageShell>
  );
}
