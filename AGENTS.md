# AGENTS.md

Project guide for AI coding agents working in `ketan-portfolio-world` (`https://www.ketanjakhar.com`).

## Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **2D World & Arcade:** Phaser 3 (`WorldScene`, `InteriorScene`, embedded `PhaserArcadeGames`)
- **State & Styling:** Zustand (`src/store/useGameStore.ts`), Tailwind CSS v4, Lucide icons
- **Testing & Analytics:** Vitest (`src/__tests__/`), `@vercel/analytics`

## Commands

```bash
npm run dev        # Next.js dev server (Turbopack)
npm run typecheck  # tsc --noEmit
npm test           # vitest run
npm run build      # Production build (also checks Next.js lint & types)
npm run lint       # next lint
```

Always run `npm run typecheck && npm test && npm run build` after code changes.

## Repository Map

- `src/data/portfolio.ts` — Single source of truth for profile, bio, services, achievements, work history, skills, projects, hobbies, zones, and world NPCs.
- `src/data/interiors.ts` — Multi-storey interior blueprints (`stations`, `decor`, `npcs`, `upperFloor`).
- `src/game/systems/mapData.ts` — 64×48 tile grid, roads, Central Park, buildings, solid collision map, and props.
- `src/game/systems/textures.ts` — Procedural canvas textures for tiles, buildings, vehicles, characters, and lazy-loaded interior props.
- `src/game/scenes/WorldScene.ts` — Outdoor city, traffic, park life, camera/zoom, building entry, and theme day/night lighting.
- `src/game/scenes/InteriorScene.ts` — Fixed-viewport walkable indoor rooms, elevators/stairs between floors, logos/dates, lighting, and exit transitions.
- `.agents/skills/` — Open Agent Skills (`building-interiors`, `world-map-and-interiors`, `arcade-minigames`, `portfolio-content-and-seo`, `human-copywriting`).
- `src/components/hud/` — GTA-style HUD (`TopLeftHUD`, `TopRightHUD`, `InteractiveGuide`, `ZoneBanner`, `InteractPrompt`, `ToastNotification`).
- `src/components/modals/` — `ModalManager`, `MiniGamesHub`, `PhaserArcadeGames`, `RagSimulator`, `CqrsRace`, and CV/contact modals.
- `src/app/` — `/` (playable world) plus static routes `/about`, `/projects`, `/hobbies`, `/contact`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/manifest.webmanifest`, and `/api/contact`.
- `src/lib/seo.ts` — Canonical URLs, OpenGraph/Twitter metadata helpers, and JSON-LD (`Person`, `WebSite`, `ProfilePage`, `BreadcrumbList`).

## Critical Invariants

1. **SSR safety in `textures.ts`:** `TopLeftHUD` and `LoadingScreen` import `generateAvatarDataUrl` from `src/game/systems/textures.ts`. Keep Phaser imports **type-only** (`import type * as Phaser from "phaser"`) and use numeric `1` instead of `Phaser.Textures.FilterMode.NEAREST` so `next build` never fails with `window is not defined`.
2. **Texture lifecycle:** Never destroy live world textures when returning from `InteriorScene`. `releaseInteriorTextures()` must run only after `InteriorScene` leaves the active render pass.
3. **Solid collision & prop footprints:** Wide props (like parked cars or conference tables) span multiple tiles — mark adjacent tiles in `solidGrid` and `solidBoxes` cleanly, and avoid placing two solid props on the same tile (enforced by `src/__tests__/portfolio.test.ts`).
4. **Canonical profile & copy rules:**
   - Brand as `Ketan Jakhar · Portfolio` (`PROFILE.worldName`: `Ketan's World`), **never** `"Ketan City"`.
   - Hometown is `Chittorgarh, Rajasthan, India` — **never** mention `"Jaipur"` (enforced by unit tests).
   - Current role: `Fullstack AI Engineer` at `Sephora`; previous: `DashClicks`; availability: consulting and freelance only (not full-time).
   - Keep copy concise, plain, and human — avoid repetitive buzzwords or inflated metric banners.
5. **Mobile-first UX:** Never show desktop key hints (`Press E`, `WASD`, `Shift`, `BACKSPACE`) on touch/compact screens (`src/lib/input.ts`).
6. **Secrets:** Never commit `.env.local` or expose private API keys. Never submit real test payloads to Formspree during automated QA.
