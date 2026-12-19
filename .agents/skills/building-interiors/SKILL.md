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

## 3. Systematic Zoning, Reception & Animated Elevators

- Plan clear functional zones before placing props — never scatter furniture or stations randomly.
- Match each building to its real-world identity:
  - **Work HQ F1:** Centered corporate reception (desk + Receptionist NPC + dedicated feature background wall), all 5 companies behind reception with official logos & from–to dates, elevator on the right side of reception.
  - **Work HQ F2:** Active office floor with a private manager cabin, 2×2 cubicle bay with working staff, glass conference room with an ongoing meeting, and coffee pantry corner.
  - **Contact Cafe:** Cozy coffee shop with espresso service counter, barista/cashier NPC, string lights, tables, and seated coffee patrons.
  - **Education F1 / Library F2:** Campus hall with Hind Zinc (10th), Shiv Jyoti Kota (12th), and LNMIIT Jaipur (B.Tech CCE); Floor 2 is a quiet Library with bookshelves, reading tables, and studying NPCs.
  - **Hobbies Lounge:** 6 distinct corners — Music (Hip-Hop, Rock, Indie), Cricket, Masala Chai, Mountains/Travel, PlayStation gaming, and Anime & Sci-Fi movies.
  - **Arcade Hall:** Real arcade machine rows with crisp marquee info, free play, and trophy counter.
  - **Skills F1 / F2:** Floor 1 signposts taking the elevator up; **Floor 2 opens directly as a dedicated full-floor `SkillsFloorView` (NOT a popup modal!)**.
  - **Projects Studio:** High-craft exhibition gallery with spotlighted podiums and clean hierarchy.
- Multi-tile furniture (`meeting_table`, `reception`, `cafe_counter`, `book_table`) must mark `tileX - 1`, `tileX`, and `tileX + 1` solid in `solidGrid`.
- **Animated Elevators:** Use `prop: "elevator"` aligned on the same shaft tile across floors. Transition via **doors open → MC walks inside → doors close → fade/transition → doors open → MC steps out → doors close**, locking input (`isSwitchingFloor`) throughout so players never get stuck.

## 4. Upper Floors & Full-Floor Views

- Keep upper floors visually consistent with the ground floor (same flooring, walls, lighting, and aligned elevator shaft).
- When an upper floor is a dedicated React view (like **Skills Floor 2** via `skills:floorOpen`), include a clean **`Elevator to F1`** button that closes the view and triggers the arrival elevator animation back on Floor 1.
- When an upper floor's purpose is **TBD**, keep it calm and lightly furnished without filler content.

## 5. Dismissible In-World Guide

- Keep the guide minimalistic (avatar companion + concise 1-line tip + single next-stop action) and dismissible with a single click/tap (`×`) into a tiny `Guide` pill on both desktop and mobile.

## 6. Texture Memory Safety

- Register every new indoor sprite/logo in `INTERIOR_TEXTURE_KEYS` in `src/game/systems/textures.ts` so it loads lazily on entry and releases cleanly after `InteriorScene` shuts down.
- Always keep `import type * as Phaser from "phaser"` type-only in `textures.ts` for Next.js SSR safety.
