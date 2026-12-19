---
name: portfolio-content-and-seo
description: >-
  Workflow for updating Ketan Jakhar's resume data, services, achievements,
  metadata, OpenGraph image, JSON-LD structured data, sitemap, and robots rules.
  Use when editing portfolio.ts, seo.ts, layout.tsx, opengraph-image.tsx, or subpages.
---

# Portfolio Content & SEO Workflow

## Key Files

- `src/data/portfolio.ts` — Canonical source for `PROFILE`, `EXPERIENCE`, `SKILL_CATEGORIES`, `SIDE_PROJECTS`, `HOBBIES`, and `ZONES`.
- `src/lib/seo.ts` — `SITE_URL`, `SITE_TITLE`, `DEFAULT_DESCRIPTION`, `buildPageMetadata`, `buildBreadcrumbData`, and `buildStructuredData`.
- `src/app/layout.tsx` — Root metadata, fonts, `Person`/`WebSite`/`ProfilePage` JSON-LD, and Vercel Analytics.
- `src/app/opengraph-image.tsx` — Dynamic `1200×630` OG card.
- `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts` — Crawler & PWA metadata.
- `src/app/{about,projects,hobbies,contact}/page.tsx` — Static routes with page-level metadata and `BreadcrumbList` JSON-LD.

## Rules to Follow

1. **Facts & positioning:** Role is `Fullstack AI Engineer` at `Sephora` (`Nov 2025 – Present`), previous company `DashClicks`, hometown `Chittorgarh, Rajasthan, India` (never `Jaipur`), and open to consulting/freelance only.
2. **Concise human copy:** Keep summaries, bios, and HUD labels short, plain, and free of buzzword repetition.
3. **Title & OG consistency:** Root title is `Ketan Jakhar · Portfolio`; subpages use `%s · Ketan Jakhar`; `openGraph.images` and `twitter.images` point to `/opengraph-image`.
4. **Verify:** Run `npm run typecheck && npm test && npm run build` and check `portfolio.test.ts` schema assertions pass.
