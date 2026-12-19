# CLAUDE.md

See [AGENTS.md](./AGENTS.md) for the full architecture map, commands, and project invariants.

## Quick Working Rules for Claude Code

- Read `src/data/portfolio.ts` before editing any bio, role, skill, or SEO copy so facts stay consistent across the HUD, modals, and subpages.
- Use `import type * as Phaser from "phaser"` inside `src/game/systems/textures.ts` (client HUD components import `generateAvatarDataUrl` during SSR).
- Verify every change with:
  ```bash
  npm run typecheck && npm test && npm run build
  ```
- Relevant project skills live in `.agents/skills/` (open Agent Skills format).
