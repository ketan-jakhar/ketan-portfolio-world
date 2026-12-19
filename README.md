# Ketan City — Interactive AI Engineer Portfolio

A walkable, modern pixel-art tech city portfolio for **Ketan Jakhar** — **Fullstack AI Engineer at SEPHORA** & **AI-Enabled Builder** based in **Chittorgarh, Rajasthan**. Built with **Next.js 15**, **TypeScript**, **Phaser 3**, **Zustand**, and **Tailwind CSS v4**.

## Key Features
- **Cohesive Side-by-Side City World (`Ketan City`):** 8 detailed architectural buildings lined up along realistic staggered boulevards (`WORK` + `SKILLS`, `PROJECTS` + `ARCADE`, `ABOUT ME` + `HOBBIES`, `EDUCATION`, and waterfront `CONTACT`), park ponds, wooden pedestrian bridge, blinking server racks, career metric billboards, drifting cloud shadows, and glowing **Dark/Night** building windows & streetlamps.
- **8 Full Walkable Interiors:** Walk to any doorway and press `E` (or tap `A` on mobile) to enter dedicated rooms with interactive desks, terminals, whiteboards, overhead spotlights, floating motes, and `EXIT TO CITY` doors (`Backspace` / `E` / button).
- **Realistic Traffic & Collision Physics:** Cars stop smoothly with glowing red brake lights whenever you step in front of them, avoid overlapping other cars, turn on headlights at night, and all trees/props/walls block movement cleanly.
- **3 Playable Mini Games (`ARCADE` Hall & HUD Gamepad):**
  - **Bug Squasher** (Sephora Jira triage sprint with golden AI Auto-Fix orbs)
  - **Kafka Catch** (catch `200ms` packets, dodge `5s` timeouts via touch/mouse/arrows)
  - **AI Stack Match** (memory card game pairing Ketan's real technologies & metrics)
- **GTA-Style Persistent HUD & Bottom-Left City Radar:** Live location badge, rotating impact metrics (`$4M+`, `600x`, `100K+`, `95%`, `5s→200ms`, `80%`), 5-star discovery meter, **CV** (with clean `@media print` PDF output), **Arcade**, **Contact**, **Map**, **Day/Night**, **SFX**, and **Menu**.
- **Full Desktop & Mobile Responsiveness:** `WASD` / `Arrow Keys` / click-to-walk on desktop; multi-touch virtual joystick + `RUN`/`A` buttons on **both portrait and landscape phones**.
- **Standalone Shareable Pages:** `/about`, `/projects`, `/hobbies`, and `/contact` (copy email/phone, WhatsApp, LinkedIn, GitHub, validated contact form ready for `mailto:` or `NEXT_PUBLIC_FORMSPREE_URL`).

## Run Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Quality Scripts
- `npm run typecheck` — TypeScript strict check
- `npm test` — Vitest unit tests (data integrity, zero-Jaipur guard, Sephora/DashClicks accuracy, all 9 skill terminals, walkable spawns, A* pathfinding)
- `npm run build` — Production build

## Customize Content
Edit **`src/data/portfolio.ts`** (single source of truth for profile, availability, experience, skills, side projects, hobbies, fun facts, and NPCs). Set `NEXT_PUBLIC_FORMSPREE_URL` in `.env.local` if you'd like form submissions routed to Formspree.
# ketan-portfolio-world
