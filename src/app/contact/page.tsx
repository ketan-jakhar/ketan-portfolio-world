import type { Metadata } from "next";
import PageShell from "@/components/sections/PageShell";
import ContactSection from "@/components/sections/ContactSection";
import { buildBreadcrumbData, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Contact Ketan Jakhar for consulting and freelance projects — backend APIs, automation, frontend & product UI, MVPs, and technical advisory.",
  path: "/contact",
  keywords: ["Hire Engineer", "Consulting India", "Freelance Developer", "Contact Ketan Jakhar"],
});

export default function ContactPage() {
  const breadcrumb = buildBreadcrumbData("Contact", "/contact");
  return (
    <PageShell activeHref="/contact">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <ContactSection />
    </PageShell>
  );
}
