---
name: arcade-minigames
description: >-
  Workflow for adding, tuning, or removing playable mini-games in the Arcade
  building and modal hub (Snake, Memory Match, Space Shooter, Flapper, Platformer).
  Use when editing PhaserArcadeGames.tsx, MiniGamesHub.tsx, or Arcade stations.
---

# Arcade Mini-Games Workflow

## Key Files

- `src/components/modals/demos/PhaserArcadeGames.tsx` — Embedded Phaser 3 scenes (`ShooterScene`, `FlapperScene`, `PlatformerScene`) with offline procedural pixel art, keyboard + window key bridge + touch controls, and `localStorage` best scores.
- `src/components/modals/demos/MiniGamesHub.tsx` — Tabbed Arcade switcher (`GameTab`), `SnakeGame`, `MemoryMatchGame`, and `PhaserArcadeGames`.
- `src/store/useGameStore.ts` — `ModalType` `"arcade"` tab union.
- `src/data/interiors.ts` — `arcade` building `stations` (`arcade_cab` props) and host NPC copy.
- `src/components/modals/ModalManager.tsx` & `src/data/portfolio.ts` — Arcade modal subtitle and zone toast copy.

## Rules to Follow

1. **Zero external CDN art:** Generate sprites and backdrops procedurally inside `buildArcadeTextures` so games work offline without CORS or network latency.
2. **Clean Phaser teardown:** Always destroy the embedded `Phaser.Game` instance (`gameInstance.destroy(true)`) and remove `window` key listeners in `useEffect` cleanup.
3. **Desktop + Mobile controls:** Support Arrow keys, `WASD`, pointer/tap, and mobile touch buttons (`sm:hidden`).
4. **Keep counts in sync:** When adding or removing a game, update `GameTab` in `MiniGamesHub.tsx`, `useGameStore.ts`, `interiors.ts` (`arcade`), `ModalManager.tsx`, and `portfolio.ts` (`arcade.toastLine`).
5. **Verify:** Run `npm run typecheck && npm test && npm run build`.
