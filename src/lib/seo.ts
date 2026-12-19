import type { Metadata } from "next";
import { PROFILE, SKILL_CATEGORIES } from "@/data/portfolio";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.ketanjakhar.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Ketan Jakhar · Ketan City";

export const DEFAULT_DESCRIPTION =
  "Ketan Jakhar is a Fullstack AI Engineer & Builder at SEPHORA focused on autonomous AI agents, AI-powered applications, RAG pipelines, and full-stack systems. Based in Chittorgarh, India — open to AI consulting & freelance projects.";

export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
}): Metadata {
  const canonicalUrl = `${SITE_URL}${path === "/" ? "" : path}`;
  return {
    title,
    description,
    keywords: [
      "Ketan Jakhar",
      "AI Engineer",
      "AI Builder",
      "Fullstack AI Engineer",
      "AI Agents",
      "SEPHORA",
      "Chittorgarh",
      "AI Consulting",
      "Freelance AI Engineer",
      ...keywords,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${PROFILE.name}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${PROFILE.name}`,
      description,
    },
  };
}

export function buildStructuredData() {
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;
  const knowsAbout = Array.from(
    new Set([
      "AI Agents",
      "Autonomous AI Agents",
      "AI Applications",
      "Fullstack AI Engineering",
      "System Design",
      ...SKILL_CATEGORIES.flatMap((cat) => cat.items),
    ])
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: PROFILE.name,
        url: SITE_URL,
        jobTitle: "Fullstack AI Engineer",
        description: DEFAULT_DESCRIPTION,
        email: `mailto:${PROFILE.email}`,
        telephone: PROFILE.phone,
        worksFor: {
          "@type": "Organization",
          name: "SEPHORA",
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: PROFILE.education.institution,
        },
        homeLocation: {
          "@type": "Place",
          name: PROFILE.hometown,
        },
        sameAs: [PROFILE.github, PROFILE.linkedin],
        knowsAbout,
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        inLanguage: "en",
        author: { "@id": personId },
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: `${PROFILE.name} — ${PROFILE.title}`,
        description: DEFAULT_DESCRIPTION,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      },
    ],
  };
}
