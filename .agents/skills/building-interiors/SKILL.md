---
name: building-interiors
description: >-
  Standards and workflow for designing and editing walkable building interiors
  in Phaser 3 (fixed non-scrolling viewport, text/logo/date placement, reception
  desks, elevators, multi-storey consistency, and TBD upper floors). Use when
  modifying interiors.ts, InteriorScene.ts, or interior sprites in textures.ts.
---

# Building Interiors Standards

## 1. Fixed Viewport (Desktop & Mobile)

- Inside `InteriorScene`, **never** call `this.cameras.main.startFollow(this.player)`. Every room must remain completely fixed and centered on both desktop and mobile so the room never pans when the MC walks.
- Fit rooms with **width 100%, height auto** between the HUD safe margins (`zoom = Math.min(usableW / roomW, usableH / roomH)` with no artificial max cap), so every room spans the full available width without clipping top/bottom HUDs.
  - Desktop (`w >= 768 && h >= 540`): `leftPad = 224`, `rightPad = 16`, `topPad = 56`, `bottomPad = 78`.
  - Mobile (`< 768px`): `leftPad = 4`, `rightPad = 4`, `topPad = 124`, `bottomPad = 102`.

## 2. Text, Logo & Date Placement

- Keep north-wall clocks, windows, whiteboards/plaques, and the centered room header clearly separated on solid wall space (never overlap a clock over a window).
- Place station labels directly **above** each workstation (`sy - 17` or `sy - 27` when paired with a date subtitle), leaving enough vertical gap above them for the hover/proximity prompt (`sy - 30` / `sy - 42`).
- For company desks (e.g., **Work HQ**), display a crisp procedural logo mark (`logoKey`, e.g., `int_logo_sephora`), company name, and exact `from–to` employment period (`dateLabel`) inside a single compact badge above the desk — avoid oversized colored floor rectangles.
- Keep `EXIT TO MAP` directly on the south doorway threshold so it never clips outside the room bounds.

## 3. Realistic Zoning, Reception & Elevators

- Match each interior's floor material, rugs/inlays, lighting pools, and furniture (`reception`, `meeting_table`, `table`, `sofa`, `lamp_floor`, `cabinet`, `plant`, `server`, `arcade_cab`) to its exterior architecture.
- Multi-tile furniture (`meeting_table`, `reception`) must mark `tileX - 1`, `tileX`, and `tileX + 1` solid in `solidGrid`.
- **Work HQ** keeps:
  - A walnut-and-marble **reception desk** with a **Receptionist NPC** near the south entrance on Floor 1.
  - **All 5 companies on Floor 1 only**, using architectural floor inlays, frosted glass dividers, subtle spotlight glow, company logos, and from–to dates.
  - A functional brushed-steel **elevator** (`prop: "elevator"`) instead of stairs, aligned on the exact same shaft tile on both Floor 1 and Floor 2.
  - Spawning just outside the elevator bay when arriving on Floor 2.

## 4. Upper Floors & TBD Spaces

- Keep upper floors visually consistent with the ground floor (same flooring, walls, lighting, and aligned elevator shaft).
- When an upper floor's purpose is **TBD** (such as Work HQ Floor 2), keep it calm, lightly furnished, and labeled cleanly (`FLOOR 2 · TBD`) without adding filler stations or inventing unrelated content.

## 5. Texture Memory Safety

- Register every new indoor sprite/logo in `INTERIOR_TEXTURE_KEYS` in `src/game/systems/textures.ts` so it loads lazily on entry and releases cleanly after `InteriorScene` shuts down.
- Always keep `import type * as Phaser from "phaser"` type-only in `textures.ts` for Next.js SSR safety.
