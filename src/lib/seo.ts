import type { Metadata } from "next";
import { PROFILE, SKILL_CATEGORIES } from "@/data/portfolio";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.ketanjakhar.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Ketan Jakhar";
export const SITE_TITLE = "Ketan Jakhar · Portfolio";
export const OG_IMAGE_URL = `${SITE_URL}/opengraph-image`;

export const DEFAULT_DESCRIPTION =
  "Fullstack AI Engineer at Sephora building AI agents, scalable backends, and end-to-end products. Based in Chittorgarh, India. Open to consulting.";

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
  const fullTitle = `${title} · ${PROFILE.name}`;
  return {
    title,
    description,
    keywords: [
      "Ketan Jakhar",
      "Fullstack AI Engineer",
      "Backend Engineer",
      "Product Engineer",
      "Sephora",
      "Chittorgarh",
      "India",
      "Software Consulting",
      "Freelance Engineer",
      ...keywords,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: `${PROFILE.name} — ${PROFILE.title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}

export function buildBreadcrumbData(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name,
        item: `${SITE_URL}${path}`,
      },
    ],
  };
}

export function buildStructuredData() {
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;
  const knowsAbout = Array.from(
    new Set([
      "Backend Engineering",
      "API Design",
      "System Design",
      "Automation",
      "Web Applications",
      "Product Design",
      "Technical Advisory",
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
        alternateName: PROFILE.worldName,
        url: SITE_URL,
        image: OG_IMAGE_URL,
        jobTitle: "Fullstack AI Engineer",
        description: DEFAULT_DESCRIPTION,
        email: `mailto:${PROFILE.email}`,
        telephone: PROFILE.phone,
        worksFor: {
          "@type": "Organization",
          name: "Sephora",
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
        hasOccupation: {
          "@type": "Occupation",
          name: "Fullstack AI Engineer",
          occupationLocation: {
            "@type": "Country",
            name: "India",
          },
          skills: "Backend APIs, TypeScript, Python, Node.js, Next.js, Cloud, Automation, Product UI",
        },
        makesOffer: PROFILE.services.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.desc,
          },
        })),
        knowsAbout,
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_TITLE,
        description: DEFAULT_DESCRIPTION,
        inLanguage: "en",
        author: { "@id": personId },
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: SITE_TITLE,
        description: DEFAULT_DESCRIPTION,
        dateModified: "2026-12-19",
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      },
    ],
  };
}
