---
trigger: model_decision
description: Enforce Next.js SSR safety for Phaser texture helpers and solid collision rules in map/interior edits.
---

# SSR & Collision Safety

- In `src/game/systems/textures.ts`, never import Phaser at runtime (`import type * as Phaser from "phaser"` only) because client HUD components import `generateAvatarDataUrl` during Next.js SSR prerendering.
- Keep `src/data/portfolio.ts` free of `"Jaipur"` and `"Ketan City"` (verified by `vitest run`).
- Whenever moving or resizing props in `src/game/systems/mapData.ts` or `src/data/interiors.ts`, verify no duplicate coordinates or blocked spawn/exit tiles exist by running `npm test`.
