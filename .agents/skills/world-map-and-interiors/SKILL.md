---
name: world-map-and-interiors
description: >-
  Workflow for modifying the walkable 2D city map, roads, Central Park, NPCs,
  vehicles, procedural textures, or multi-storey building interiors in Phaser 3.
  Use when editing mapData.ts, interiors.ts, textures.ts, WorldScene.ts, or InteriorScene.ts.
---

# World Map & Interiors Workflow

> For detailed interior layout, fixed viewport sizing, company logos/dates, reception, elevator, and TBD floor rules, also read `.agents/skills/building-interiors/SKILL.md`.

## Key Files

- `src/game/systems/mapData.ts` — Tile grid (`64×48`, `TILE_SIZE = 16`), roads (`3` tiles wide), intersections (`3×3`), **Central Park** balustrade & garden lawns, buildings, props, and `solidGrid`.
- `src/game/systems/textures.ts` — Procedural canvas textures (`generateWorldTextures`, `ensureInteriorTextures`, `releaseInteriorTextures`).
- `src/game/scenes/WorldScene.ts` — Outdoor rendering, traffic, Central Park life actors (kids passing a ball, outside-footpath dog walker), collision boxes, and building entry.
- `src/data/interiors.ts` — Multi-storey interior room blueprints (`stations`, `decor`, `npcs`, `upperFloor`).
- `src/game/scenes/InteriorScene.ts` — Fixed-viewport indoor rooms, reception, elevator/stairs between floors, lighting, and exits.

## Rules to Follow

1. **Keep `textures.ts` SSR-safe:** Keep `import type * as Phaser from "phaser"` type-only and use numeric `1` for `NEAREST` filtering.
2. **Avoid prop overlaps:** Never place two props on the same `(tileX, tileY)` unless intentionally pairing `bikerack` + `bike_red`. Wide props (`parked_*`, `meeting_table`, `reception`) must block `tileX ± 1` on `solidGrid` and match `solidBoxes` dimensions.
3. **Keep Central Park open & renamed:** Refer to the central garden as **Central Park** (never "Fountain Plaza"), keep the park spacious without stray `plaza_mosaic` blue-circle blocks, and keep the dog walker on the outer footpath.
4. **Fixed interior cameras:** Never pan/follow the player inside `InteriorScene` on desktop or mobile; fit the entire room cleanly inside the HUD-safe viewport.
5. **Lazy interior textures:** Add new indoor texture/logo keys to `INTERIOR_TEXTURE_KEYS` in `textures.ts` so they load on room entry and unload after `InteriorScene` shuts down.
6. **Verify:** Run `npm run typecheck && npm test && npm run build`, then inspect live in a browser if visual layout changed.
