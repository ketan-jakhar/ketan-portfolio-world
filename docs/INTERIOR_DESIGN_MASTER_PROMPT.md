# Interior Design & 32-Bit / 3D CGI Architecture Master Prompt

> **Purpose:** Complete, production-ready architectural and engineering specification prompt for transforming every building interior in **`ketan-portfolio-world`** (`https://www.ketanjakhar.com`) into a lived-in, believable, zero-filler space rendered in a cohesive **32-bit HD illustrated + subtle 3D CGI depth style**.
>
> **How to use:** Feed this document (or any single building section) to an engineering agent alongside `AGENTS.md`, `.agents/skills/building-interiors/SKILL.md`, and `.agents/skills/human-copywriting/SKILL.md`.

---

## 0. Master Role, Context & Non-Negotiable Principles

You are simultaneously:
1. A **Senior Commercial & Hospitality Interior Architect** who thinks in spatial sightlines, circulation corridors, acoustic zoning, lighting layers, material contrast, furniture ergonomics, and functional props (nothing is ever placed "just to fill empty space").
2. A **32-Bit HD + 3D CGI Art Director** who designs crisp 2×/3× supersampled sprites with baked directional shadows, soft global-illumination bounce light, rim lighting, subtle specular reflections on glass/marble/steel, contact ambient occlusion, and material micro-textures (wood grain, terrazzo flecks, woven fabric, brushed steel, ceramic glaze).
3. A **Staff Phaser 3 & Next.js Performance Engineer** who preserves low memory usage on mobile, lazy texture loading/unloading, fixed non-scrolling full-width viewports, crisp typography, and strict SSR safety.

### 0.1 Core Philosophy
- **Every square tile must earn its place.** If an object does not support the room's real-life story, function, or circulation, remove it.
- **Zero copy-paste NPCs.** Every person inside every building has a unique silhouette, hairstyle, skin tone, outfit palette, accessory, posture, facing axis, micro-prop, and believable activity.
- **Zero copy-paste workspaces.** In offices, libraries, and cafes, each desk/cubicle/table tells a different mini-story through what sits on top of it (monitor angle, mug color, notebook, headphones, sticky notes, plant, bag under chair, sweater draped over backrest).
- **Real human proportions & walkability.** Keep every doorway, elevator lobby, and primary walkway at least **2 tiles (`32px`) wide** where practical. Wide furniture (`reception`, `meeting_table`, `cafe_counter`, `book_table`, `sofa`, `cubicle`) must block every tile it visually covers in `solidGrid`.
- **Natural, concise copy.** Follow `.agents/skills/human-copywriting/SKILL.md`: no buzzwords, no filler paragraphs, no repeated `"AI"` anchors, no giant metric billboards.

### 0.2 Hard Technical Constraints (Do Not Break)
- `src/game/systems/textures.ts` must keep `import type * as Phaser from "phaser"` (type-only!) and numeric `1` for `NEAREST` filtering so Next.js SSR prerendering never crashes with `window is not defined`.
- All new interior textures, logo badges, wall murals, and CGI-shaded furniture sprites must be registered inside `INTERIOR_TEXTURE_KEYS` so they load lazily on room entry (`ensureInteriorTextures`) and release safely after `InteriorScene` leaves the active render pass (`releaseInteriorTextures`).
- **Fixed Interior Viewport:** Inside `InteriorScene`, **never** call `this.cameras.main.startFollow(this.player)`. Always call `this.cameras.main.removeBounds()` and `this.cameras.main.stopFollow()`, fitting rooms at **100% width with auto height** between HUD safe margins on both desktop (`leftPad=216, rightPad=12, topPad=48, bottomPad=68`) and mobile (`leftPad=0, rightPad=0, topPad=118, bottomPad=96`).
- **Animated Elevators:** All multi-storey buildings (`hub`, `work`, `skills`, `education`) use aligned brushed-steel elevators (`prop: "elevator"`) on identical `(tileX, tileY)` shaft coordinates across floors, running the full sequence:
  1. Doors slide open (`220ms`)
  2. MC walks into shaft (`260ms`)
  3. Doors slide closed (`220ms`)
  4. Lift chime + transition (`160ms`)
  5. Destination doors slide open (`220ms`)
  6. MC steps out (`260ms`)
  7. Doors slide closed (`220ms`)
  Lock player input (`isSwitchingFloor = true`) during the entire sequence so nobody can ever get stuck.
- **Canonical Portfolio Facts:**
  - Branding: `Ketan Jakhar · Portfolio` (`Ketan's World`), never `"Ketan City"`.
  - Hometown: `Chittorgarh, Rajasthan, India` (never Jaipur for hometown).
  - Current role: `Fullstack AI Engineer` at `Sephora` (`Nov 2025 – Present`); previous: `DashClicks` (`Jan 2025 – Oct 2025`).
  - Availability: Consulting & freelance only (not full-time).
  - Education: **Hind Zinc School** (Class 10, Chittorgarh) → **Shiv Jyoti Senior Secondary School** (Class 12, Kota) → **LNMIIT** (B.Tech CCE, Jaipur, 2019–2023).
- **Verification Gate:** Every milestone must pass `npm run typecheck && npm test && npm run build` plus desktop (`1440×900`) and mobile (`390×844`) visual QA with **0 app console errors**.

---

## 1. Visual Direction: 32-Bit HD Illustrated + 3D CGI Hybrid Aesthetic

Every interior should feel like a **diorama miniature photographed with a soft tilt-shift lens** — crisp readable silhouettes from our 32-bit illustrated world fused with physically grounded 3D CGI depth cues.

### 1.1 Supersampling & Material Pipeline
- Render procedural textures at **`HD_SCALE = 2`** (or `3` for hero focal props like the Work HQ Reception Desk, Conference Roundtable, Contact Cafe Espresso Bar, and PlayStation TV Console) downsampled with crisp mip smoothing.
- Keep **pixel-crisp UI text** (`resolution: 3`) separate from painted surfaces so labels never blur on Retina/HiDPI displays.
- **No flat solid-color rectangles.** Every surface uses at least 3 tonal layers:
  1. Base material gradient (warm-to-cool key-to-shadow shift matching a **top-left 35° key light**)
  2. Procedural micro-grain / plank seams / terrazzo flecks / fabric weave
  3. Top-left specular highlight edge (`rgba(255,252,240,0.22–0.42)`) + bottom-right bevel shade (`rgba(15,23,42,0.28–0.45)`)

### 1.2 3D CGI Depth Cues (Achievable Lightweight in Phaser 3 WebGL/Canvas)
- **Contact Ambient Occlusion (AO):**
  - 6px dark soft strip (`0x000000`, alpha `0.26 → 0.0`) along the north wall base where wall meets floor.
  - 4px softer strip (`0x000000`, alpha `0.16`) along west/east walls.
  - Tight dark contact ellipse directly beneath every furniture leg, stool, chair, planter base, and NPC shoe, plus a softer offset cast shadow extending toward bottom-right (`+2px X, +1.5px Y`).
- **Two-Layer Height & 3/4 Extrusion:**
  - Every vertical object (`desk`, `cubicle`, `reception`, `cafe_counter`, `shelf`, `server`, `arcade_cab`, `elevator`, `meeting_table`, `book_table`) draws a **top horizontal plane** (lit brighter, shows surface objects!) AND a **front vertical skirt/facade** (darker by ~22%, shows drawers, wood slats, glass sheen, brushed steel rivets, or LEDs).
  - Doorways, elevator frames, and cabin walls use recessed dark inner jambs so openings genuinely look carved into solid walls.
- **Architectural Glass & Reflections:**
  - Glass partitions (`Work HQ` cabin, conference room, Skills server bay, Projects studio dividers) combine translucent cyan-tinted fill (`#bae6fd`, alpha `0.18–0.28`), crisp aluminum mullions (`#cbd5e1` / `#475569`), and diagonal 45° white specular streaks (`alpha 0.25`) simulating real glass reflections.
- **Global Illumination & Lighting Pools:**
  - Additive radial light sprites (`fx_glow`, `BlendModes.ADD`) tuned per room mood:
    - **Daylight window shafts:** Cool-warm trapezoid light washes falling from north mullioned windows onto the floor (`#fef9c3`, alpha `0.07–0.11`).
    - **Task lamps & banker's lamps:** Tight warm amber/emerald cones (`#fde68a` / `#34d399`, alpha `0.24–0.34`).
    - **Overhead corporate/gallery spotlights:** Soft elliptical pools centered directly over desks, podiums, and conference tables.
    - **Screen emissive bounce:** Subtle cyan, magenta, or violet floor/desk bounce glow in front of monitors, TVs, cinema screens, PlayStation console, and arcade cabinets.
- **Depth Sorting & Foreground Framing:**
  - Floor tiles & rugs: `depth 0–1.9`
  - Ambient lighting pools: `depth 1.3–2.0`
  - Portal floor mats (`elevator`, `exit`): `depth 2–3`
  - All furniture, partitions, props, NPCs, and MC: `depth = groundY` (foot pixel coordinate!) so the player naturally walks **behind** tall counters/backs of chairs and **in front** of desks/walls.
  - Overhead string lights, pendant cables, projector beams, floating dust motes: `depth 450–850`.
  - Nameplates, company logo badges, and interaction prompts: `depth 898–935`, with strict vertical clearance rules.

### 1.3 Material Palette Matrix
| Material | Base Hex | Shadow / Grout | Highlight | Used In |
| --- | --- | --- | --- | --- |
| Warm European Oak | `#c9986b` | `#7c4d25` | `#e7c7a6` | About Loft, Contact Cafe, Hobbies, Library |
| Dark Walnut Veneer | `#6b3c1c` | `#3b1c0a` | `#9a5a2c` | Work HQ Reception, Manager Cabin, Bookshelves |
| Carrara Marble | `#f1f5f9` | `#cbd5e1` | `#ffffff` | Work HQ Lobby, Reception Counter, Cafe Bar |
| Architectural Slate | `#334155` | `#1e293b` | `#64748b` | Work HQ, Skills Lab, Projects Studio |
| Polished Terrazzo | `#d9cbb8` | `#b8a68e` | `#f5efe6` | Education Campus Hall |
| Brushed Steel | `#94a3b8` | `#475569` | `#e2e8f0` | Elevators, Espresso Machines, Appliances |
| Charcoal Carpet Tile | `#1e2533` | `#141924` | `#2a3345` | Work HQ F2 Cubicles, Conference Room |
| Anodized Aluminum | `#475569` | `#1e293b` | `#cbd5e1` | Glass Partition Frames, Window Mullions |
| Brass / Champagne Gold | `#d4a017` | `#8f6506` | `#fde68a` | Reception Trim, Pendant Shades, Trophy Rails |
| Deep Acoustic Navy | `#141338` | `#09081c` | `#2b2768` | Arcade Hall, Anime/Sci-Fi Corner |

### 1.4 Typography & Label Discipline (Zero Overlaps)
- **Room Header:** Centered cleanly on the north wall (`y = TILE_SIZE - 1`), uppercase bold, dark slate pill backing.
- **Room Subtitle:** Centered directly below the north wall header (`y = TILE_SIZE * 2 + 8`). **Never place bookshelves, tall cabinets, or clocks inside this center span (`30%–70%` width on row 2).**
- **North Wall Fixtures:** Keep clocks, windows, whiteboards, menu boards, and murals strictly in non-overlapping horizontal bands (e.g., outer windows at `2.6` and `cols - 2.6`, clock at `0.192`, secondary frames at `0.28`/`0.72` only when no panoramic windows occupy that band).
- **Station Nameplates:** Placed **above** the station silhouette (`sy - 18` single line, `sy - 27` with subtitle/date). Proximity prompt (`Press E` / `Tap`) bounces cleanly above the nameplate (`sy - 31` / `sy - 42`).
- **Company Badges (Work HQ F1):** Crisp padded dark pill containing `[Official Logo] [Company Name / From–To Date]`. Minimum padding: `6px` left of logo, `8px` gap between logo and text, `8px` right margin.
- **Bottom Action Bar:** Keep `EXIT TO CITY (BACKSPACE)` and the contextual `E ...` interact button **side-by-side** in one horizontal flex row so the bottom HUD height never jumps upward and collides with the canvas `EXIT TO MAP` mat.

---

## 2. Building-by-Building Architectural Blueprints

All room coordinates use `(tileX, tileY)` on a `TILE_SIZE = 16` grid (row `0..1` = north architectural wall, row `rows - 1` = south doorway wall, col `0` and `cols - 1` = outer structural walls).

---

### 2.1 Contact Cafe (`contact` — `26 × 16` tiles, Real Working Third-Wave Coffee Shop)

**Design Concept:** A sunlit, bustling neighborhood specialty coffee shop where people actually **work on laptops, catch up over lattes, wait at the pickup bar, and browse a tiny bookshelf**. Warm cedar timber, sage-emerald accent wall, exposed brass pendant lamps, black chalkboard menu, real espresso equipment, zero empty filler tables.

#### Spatial Zoning Map
- **North Wall (`row 0..1`):** Deep forest-emerald tile wall (`#064e3b`) with twin panoramic sunlit windows (`0.22` and `0.78`), minimalist wall clock (`0.105` clear of window), hanging **chalkboard menu** behind the central counter listing drinks (`Espresso`, `Flat White`, `Masala Chai`, `Cold Brew`, `Croissant`), and warm **Edison bulb string lights** draped across the ceiling line (`y = 2.4`).
- **Zone A — Espresso & Order Counter (`x: 9..17, y: 4..7`):**
  - Curved slatted-oak & Carrara-marble **service counter** (`cafe_counter` at `(13, 6)`, spanning `x: 11..15` solid!).
  - **What sits ON the counter (left → right):**
    1. Commercial **2-group stainless espresso machine** with dual portafilters, pressure gauge, and tiny rising steam wisps
    2. Dark hopper **conical burr grinder** next to a metal knock box
    3. Ceramic **pour-over carafe + V60 dripper** and tiny stack of warm linen cups
    4. Sleek matte-black **POS touchscreen register** facing the barista (`ORDER / MESSAGE`) with tiny card tap terminal
    5. Small **ceramic tip jar** + napkin dispenser
    6. Curved **glass pastry display case** with golden croissants, chocolate muffin, and banana bread slices
  - **Pickup mat (`x: 15, y: 6`):** Two labeled takeaway cups waiting beside a little wooden tray.
  - **Interactive tie-in:** Stepping up to the counter opens the **Contact Form** (`ORDER / MESSAGE · Consulting & freelance`).
- **Zone B — Coffee Bar & Chai Corner (`x: 3..7, y: 5..7`):**
  - Small warm oak side bar (`bar` at `(5, 6)`) with brass **kettle, spiced chai tins, cold-brew tap tower, syrups rack (vanilla/caramel/hazelnut)**, and a little menu card (`ESPRESSO · Speed Boost`).
  - Interaction triggers the existing `chai` speed boost!
- **Zone C — Résumé / Career Corner (`x: 19..23, y: 5..7`):**
  - Warm minimalist **community notice & digital kiosk desk** (`screen` at `(21, 6)`) styled like a cafe bulletin corner — wooden easel frame, pinned cards (GitHub, LinkedIn, Email, WhatsApp), and interactive **Download / View Résumé** station.
- **Zone D — Left Window Work Tables (`x: 3..10, y: 9..12`):**
  - **Table 1 `(5, 10)` — Solo Remote Worker:** 1.75×1.35 oak bistro table with **open silver laptop** showing code editor glow, **matte-green ceramic latte mug** (with faint steam), **notebook + pen**, tangled charging cable running toward wall outlet, **black canvas backpack** resting beside chair leg.
  - **Table 2 `(9, 10)` — Freelance Designer:** Oak bistro table with **tablet + stylus**, **iced coffee glass with straw**, **small potted succulent**, **over-ear headphones** resting beside an open sketchbook.
- **Zone E — Right Cozy Seating Tables (`x: 16..23, y: 9..12`):**
  - **Table 3 `(17, 10)` — Friends Catching Up:** Round cafe table with **two ceramic cappuccinos**, **shared croissant plate with crumbs**, **two smartphones** face-down on the wood, warm amber table candle.
  - **Table 4 `(21, 10)` — Quiet Reader:** Bistro table with **thick paperback book** held open, **reading glasses**, **small espresso cup + glass of sparkling water**, soft pooled light from nearby floor lamp.
- **Zone F — South Waiting & Condiments (`x: 2..23, y: 12..14`):**
  - Tiny self-serve **condiment stand** (`cabinet` at `(3, 12)`): brown sugar jar, oat milk carton, wooden stirrers, napkin box.
  - **Potted monstera & fiddle-leaf fig** framing corners (`(2,3)`, `(23,3)`, `(2,13)`, `(23,13)`).
  - Warm standing brass floor lamps at `(2,8)` and `(23,8)`.
  - Clean open aisle down the exact center (`x: 11..15, y: 8..14`) leading directly from the glass timber entrance door to the ordering counter.

#### Unique Cafe NPCs (Zero Duplicates!)
| ID / Name | Exact Tile | Facing | Unique Appearance | Micro-Prop & Live Activity | Short Dialogue |
| --- | --- | --- | --- | --- | --- |
| `contact-barista` (**Barista**) | `(13, 5)` | `down` | Forest-green canvas apron over cream tee, tied dark bun, warm smile, cloth tucked in pocket | Operates espresso machine, occasional subtle arm/steam animation, takes orders at POS | *"What can I get you? Use the counter to send Ketan a message."* |
| `cafe-waiter` (**Server**) | `(15, 7)` (gentle pause loop to `(18, 9)` and back!) | Axis-aware 4-dir | Olive polo, rolled sleeves, brown bistro half-apron, short fade | Carries a tiny round tray with latte cup delivering from pickup bar to right table | *"Fresh pour-over just landed on Table 3."* |
| `cafe-worker-1` (**Dev**) | `(5, 11)` | `up` (toward laptop) | Charcoal hoodie, glasses, wavy hair, sneakers | Typing on silver laptop (gentle head/shoulder typing cadence), sipping latte | *"Great Wi-Fi here. Good spot to ship a side project."* |
| `cafe-worker-2` (**Designer**) | `(9, 11)` | `up` (toward tablet) | Mustard knit sweater, bob cut with pink clip, tote bag | Sketching on tablet with stylus, occasional pause to sip iced coffee | *"Love sketching interfaces near the window light."* |
| `cafe-guest-1` (**Friend A**) | `(16.4, 11)` | `right` | Denim jacket over white tee, red cap | Chatting across the table with alternating tiny `•••` speech pip | *"Have you tried the masala chai yet?"* |
| `cafe-guest-2` (**Friend B**) | `(18.0, 11)` | `left` | Teal cardigan, dark skin, earrings, bun | Nodding and responding with alternating `!` pip, holding warm mug | *"Second cup already — and check Ketan's CV on the right."* |
| `cafe-reader` (**Reader**) | `(21, 11)` | `up` | Terracotta scarf, glasses, messenger bag | Turning pages of a paperback next to a glass of water | *"Quiet corner, good espresso."* |

#### Lighting & Atmospheric Polish
- Warm golden daylight shafts from the two north panoramic windows (`#fef3c7`, alpha `0.10`).
- Soft amber glow pools (`#fbbf24`, alpha `0.26`) under each Edison ceiling bulb and floor lamp.
- Tiny rising **white steam wisps** drifting softly off the espresso machine and 2 table mugs (slow, subtle, capped low on mobile).
- Subtle dust motes lazily rising through the window sunbeams.

---

### 2.2 Work HQ · Floor 1 (`work` F1 — `28 × 17` tiles, Corporate Reception Lobby & Career Gallery)

**Design Concept:** A sleek, high-craft flagship headquarters lobby inspired by modern tech/design offices (warm walnut slats, brushed brass, frosted architectural glass, Carrara marble arrival runner, acoustic slate flooring). **Every company lives on Floor 1 only**, systematically arranged **behind** a distinct centered corporate reception booth, with the **elevator positioned right beside reception**.

#### Spatial Zoning Map
- **South Arrival Corridor (`x: 12..17, y: 13..15`):**
  - Polished pale-marble arrival path leading straight in from the brushed-aluminum glass entrance doors (`exitTile: (14, 15)`).
  - Brushed-steel floor mat (`EXIT TO MAP`) with clean spacing clear of the bottom HUD.
- **Zone A — Centered Corporate Reception Booth (`x: 10..18, y: 10..13`):**
  - **Feature Background Wall (`x: 10.6..18.4, y: 10.0..12.8`):** Vertical **fluted dark-walnut slat paneling** framed in thin champagne-gold brass trim, softly backlit by warm concealed LED cove strip lighting (`#fde68a`, alpha `0.22`).
    - Keep the center of this wall clean so **zero text collides behind the Receptionist's head/nameplate**!
  - **Reception Desk (`reception` at `(14, 12)`, solid `x: 13..15`):**
    - Curved walnut front with horizontal brass inlay stripe + thick white Carrara marble countertop.
    - **On top of the desk:** sleek tilted dual-sided monitor facing the receptionist, visitor sign-in iPad stand, tiny brass call bell, ceramic bud vase with eucalyptus/pink stem, neat holder with matte-black pens.
  - **Flanking architectural planters:** Tall twin fiddle-leaf fig planters in matte-charcoal ceramic pots at `(10, 12)` and `(18, 12)`.
- **Zone B — Lobby Waiting Lounge (`x: 2..8, y: 11..14`):**
  - Deep-slate woven wool rug framing a curved cognac/navy leather lounge sofa (`(5, 13)`), low marble coffee table (with 2 architecture magazines + glass water carafe), standing brass arc floor lamp (`(3, 13)`), and corner palm (`(2, 14)`).
- **Zone C — Elevator Lobby (`x: 22..26, y: 10..14`):**
  - Positioned clearly **on the right side of the reception zone** (`elevator` at `(24, 12)`).
  - Dark terrazzo elevator bay inlay with glowing emerald call-strip accent, brushed-steel double sliding doors, digital `F1 / F2` indicator triangle above, brass call button panel, and a clean lobby floor plant at `(25, 14)`.
  - Floor directory placard on the right side edge (`F1 · Companies` / `F2 · Office`).
- **Zone D — Career Exhibition Zone (ALL 5 Companies Behind Reception):**
  - Clean symmetrical **3 + 2 executive gallery arrangement** on subtle frosted-slate architectural floor inlays (NO bright neon boxes!), soft recessed ceiling spotlights centered over each desk, and **frosted glass acoustic dividers** between top-row pods:
    1. **SEPHORA** (`Nov 2025 – Present`) — `(6, 5)` | Official monochrome flame `S` emblem | Desk props: wide monitor, skincare-minimal matte-black notebook, ceramic mug, sleek desk lamp.
    2. **DASHCLICKS** (`Jan 2025 – Oct 2025`) — `(14, 5)` | Official pink→purple D-arc with 3 dash nodes | Desk props: dual monitor, PR flowchart pad, mechanical keyboard, insulated tumbler.
    3. **RESOURCEPLAN** (`Feb 2024 – Dec 2024`) — `(22, 5)` | Official white `rP` blue ribbon badge | Desk props: cloud topology screen, headset stand (voice calling), espresso cup.
    4. **ZELTALABS** (`Dec 2022 – Feb 2024`) — `(10, 8)` | Official navy-to-burgundy hexagon mosaic `LT` | Desk props: ultra-wide ticker monitor, Kafka queue notes pad, green plant pot.
    5. **DEMONS** (`Nov 2021 – Nov 2022`) — `(18, 8)` | Official black cyan→orange→pink crown-eye emblem | Desk props: sleek dark laptop, Web3 hardware key, matte teal mug.
  - Flanking north-wall infrastructure racks (`server` at `(2, 3)` and `(25, 3)`) with subtle blinking LEDs showing engineering backbone.
  - North wall features: twin mullioned daylight windows (`2.6` and `25.4`) casting soft floor light patches, minimalist analog wall clock (`0.192`), twin project architecture whiteboards (`0.28`, `0.72`).

#### Unique Floor 1 NPCs
| ID / Name | Exact Tile | Facing | Appearance | Activity | Short Dialogue |
| --- | --- | --- | --- | --- | --- |
| `work-receptionist` (**Receptionist**) | `(14, 11)` | `down` | Tailored charcoal blazer, ivory blouse, neat dark hair, subtle gold badge | Welcoming guests at desk, slight breathing bob, typing sign-ins | *"Welcome to Work HQ! All 5 companies are behind reception. Take the elevator on the right to see Floor 2."* |
| `work-visitor` (**Visitor**) | `(5, 12)` (optional gentle sit/pause!) | `down`/`right` | Camel trench coat, brown leather briefcase, short beard | Waiting quietly on the lobby lounge sofa browsing a phone | *"Heading up to the conference room on Floor 2 in a minute."* |

---

### 2.3 Work HQ · Floor 2 (`work` F2 — `28 × 17` tiles, Live Active Corporate Office)

**Design Concept:** Step out of the elevator into a buzzing, authentically detailed modern engineering office — **distinct rooms separated by glass walls & acoustic trim**, **personalized employee cubicles**, a **fully dressed executive manager cabin**, a **glass conference room with a live meeting (TV, projector, roundtable)**, and a **real pantry/coffee corner**.

#### Architectural Room Layout
1. **Manager's Private Cabin (`x: 1..8, y: 2..8`, NW corner):**
   - **Walls:** Brushed anodized-aluminum **floor-to-ceiling glass walls** on the south (`y = 8`) and east (`x = 8`) sides with a **2-tile open sliding glass door** at `(5..6, 8)` and subtle frosted privacy band across waist height.
   - **Flooring:** Warm herringbone walnut wood planks + charcoal woven accent rug underneath the desk.
   - **Executive Desk (`size: 46 × 24` world px, centered at `(5, 5)`):**
     - **Exact tabletop inventory:**
       1. Large curved ultra-wide monitor + silver laptop open beside it
       2. Leather-bound planner & brass fountain pen
       3. Warm white ceramic coffee mug on a cork coaster
       4. Minimalist brass banker/architect desk lamp casting a tight warm pool
       5. Small brushed-steel nameplate & tiny potted succulent
       6. Smartphone resting on a wireless charging puck
   - **Behind Desk:** Tall ergonomic black leather high-back chair (`manager` seated/standing right at `(5, 4)` or `(5, 6)`), walnut credenza/bookcase against the west wall (`(2, 3)`) holding binders, framed award plaque, and glass water carafe.
   - **Guest Side:** Two slim mid-century guest chairs facing the desk across the rug + tall corner ficus plant (`(8, 3)`).
   - **Wall:** Framed landscape print + crisp glass-door label `"CABIN"`.

2. **Glass Conference Room (`x: 17..26, y: 2..9`, NE corner):**
   - **Walls:** Full architectural **acoustic glass partition** with aluminum mullions along the west (`x = 17`) and south (`y = 9`) walls, sliding glass doorway at `(19..20, 9)`. Tiny illuminated **red/emerald status light** beside door frame (`"CONFERENCE ROOM · LIVE"`).
   - **Round / Oval Conference Table (`size: 62 × 32` world px, centered at `(21.5, 6)`):**
     - Matte walnut veneer with recessed brushed-steel center **cable grommet & speakerphone puck** in the middle.
     - **Tabletop inventory:** 3 open laptops at varied angles, 2 paper notebooks with pens, 1 glass pitcher of water + 3 tumblers, 1 small bowl of mints, sleek conference mic array.
   - **Display Wall (North Wall inside Conference Room, `x: 21.5, y: 1.1`):**
     - Wall-mounted **75-inch flat-panel Conference TV** displaying a crisp live architecture slide / sprint roadmap graphic (subtle cool-blue screen bounce light washing across the north end of the roundtable!).
   - **Ceiling-Mounted Projector + Cone Beam:**
     - Matte-white compact **ceiling projector** suspended near `(21.5, 8.2)` aimed north toward the screen, emitting a **very faint translucent diagonal projector beam** (`#bae6fd`, alpha `0.06–0.09`, zero obstruction of NPCs!) across the meeting zone.
   - **Acoustic Touches:** Pinned dry-erase sticky-note whiteboard on the east glass/wall corner, sleek credenza with stacked folders, tall corner plant (`(25, 3)`).

3. **2×2 Personalized Employee Cubicle Bay (`x: 9..16, y: 7..13`, Center Floor):**
   - **Acoustic Zoning:** Subtle charcoal-slate carpet tile bay with chamfered transition strip separating it from the hallway.
   - **4 Individual Cubicles — EVERY CUBICLE IS UNIQUE** (different desk clutter, monitor layout, personal accessory, and chair color — zero clone desks!):
     - **Cubicle A `(11, 8)` — Backend Engineer (`"Engineer"`):**
       - *Monitors:* Dual vertical+horizontal monitors (green terminal logs + API trace view)
       - *Desk clutter:* Matte-black mechanical keyboard, oversized insulated steel bottle, crumpled sticky notes, Rubik's cube, headphones on stand.
       - *Chair:* Dark mesh ergonomic chair with slate hoodie draped over backrest.
     - **Cubicle B `(15, 8)` — Product Designer (`"Designer"`):**
       - *Monitors:* Single color-calibrated wide display showing clean UI wireframe cards
       - *Desk clutter:* Drawing tablet + stylus, Pantone swatch card fan, ceramic matcha mug, tiny pastel desk succulent, clean brass lamp.
       - *Chair:* Soft cream-gray fabric chair with pink tote bag hanging beside side panel.
     - **Cubicle C `(11, 11)` — AI / ML Researcher (`"Researcher"`):**
       - *Monitors:* Laptop on aluminum riser + secondary dashboard display (node graph visual)
       - *Desk clutter:* Printed paper stack with highlighter, coiled USB cable, vintage ceramic mug, tiny stress ball, corkboard pin-up strip on divider wall.
       - *Chair:* Slate-blue swivel chair with navy puffer vest on back.
     - **Cubicle D `(15, 11)` — QA / DevOps (`"DevOps"`):**
       - *Monitors:* Wide split-screen display (green passing CI checks / server uptime bars)
       - *Desk clutter:* Sticky-note checklist, tiny rubber duck mascot, iced coffee cup with straw, small Bluetooth speaker, coiled Ethernet cable.
       - *Chair:* Charcoal task chair with orange backpack tucked beside desk leg.

4. **Pantry & Coffee Corner (`x: 2..8, y: 11..15`, SW corner):**
   - **Flooring:** Warm terracotta-slate micro-tile grid contrasting cleanly against the office carpet.
   - **Equipment Counter (`coffee_machine` at `(4, 12)`):**
     - Commercial stainless **bean-to-cup coffee machine** (tiny blinking status LEDs + faint rising steam wisp), **mini-fridge** tucked beneath/beside, **electric kettle**, stacked ceramic mugs (cobalt, ochre, sage), **glass jar of coffee beans**, sugar/creamer caddy.
   - **Break Table (`(7, 13)`):** High-top round oak bistro table with 2 barstools, small napkin holder, and half-empty espresso cup.
   - **Snack / Supplies Shelf (`(2, 14)`):** Microwave nook + fruit bowl (tiny oranges/apples) + water dispenser cooler with visible blue jug!

5. **Shared Office Utility & Elevator Lobby (`x: 22..26, y: 10..15`, East Side):**
   - Aligned **`ELEVATOR · F1`** at `(24, 12)` with identical brushed-steel animated sliding doors.
   - **Print / Mail Alcove (`(24, 14)` or side cabinet `(22, 14)`):** Compact multifunction network printer/scanner with paper tray & tiny blue status LED, recycling bin pair (blue paper / gray general), umbrella stand.
   - Clear **2-tile main circulation spine** running horizontally (`y: 9..10`) and vertically (`x: 17..18` / `x: 8..9`) linking Cabin, Cubicles, Conference Room, Pantry, and Elevator seamlessly.

#### Unique Floor 2 NPCs (Every Person Doing Something Different!)
| ID / Name | Tile | Facing | Appearance | Live Activity |
| --- | --- | --- | --- | --- |
| `work-lead` (**Lead**) | `(5, 6)` | `down` | Tailored navy blazer, crisp white shirt, glasses, short fade | Reviewing roadmap notes at manager cabin desk |
| `work-dev-1` (**Engineer**) | `(11, 9)` | `up` | Forest hoodie, short hair, wireless earbuds | Coding in Cubicle A (dual terminal monitors) |
| `work-dev-2` (**Designer**) | `(15, 9)` | `up` | Rose sweater, bob cut + clip, canvas tote | Refining wireframes in Cubicle B |
| `work-ai-1` (**Researcher**) | `(11, 12)` | `up` | Mustard cardigan, bun, glasses | Testing pipeline graphs in Cubicle C |
| `work-qa-1` (**DevOps**) | `(15, 12)` | `up` | Denim shirt, red cap, sneakers | Watching CI uptime checks in Cubicle D |
| `work-conf-1` (**Speaker**) | `(19.8, 6)` | `right` | Emerald blazer, dark skin, earrings | Standing/presenting toward the TV & roundtable (`•••` pip) |
| `work-conf-2` (**PM**) | `(22.4, 5.2)` | `down` | Coral blouse, wavy hair, laptop | Taking meeting notes at roundtable |
| `work-conf-3` (**Architect**) | `(22.4, 6.8)` | `up` | Charcoal turtleneck, short beard | Listening/nodding at roundtable (`!` pip) |
| `work-coffee` (**Break**) | `(4, 13)` | `up` | Sky-blue polo, khaki chinos | Standing right beside coffee machine pouring a fresh mug |

---

### 2.4 Education Building · Floor 1 (`education` F1 — `26 × 16` tiles, School & College Campus Hall)

**Design Concept:** Warm heritage Indian/modern campus architecture — cream limestone terrazzo floor, deep burgundy wainscoting, brass handrails, polished teak display cases, crisp green chalkboards, trophy cabinet, and a clear chronological walkway tracing Ketan's exact academic path.

#### Spatial Zoning Map
- **North Wall (`row 0..1`):** Deep burgundy academic wall (`#7f1d1d`) with centered header **`EDUCATION · FLOOR 1`**, unobstructed subtitle below, outer mullioned windows casting golden daylight rectangles, left & right flanking bookshelves (`tileX: 2, 5, 20`) — **zero bookshelves blocking the center subtitle!**
- **Chronological Milestone Row (Left → Right, `y: 5..7`):**
  1. **Hind Zinc School (`(5, 6)`) — Class 10 · Chittorgarh:**
     - Framed vintage-green chalkboard (`school_board`) with tiny chalk geometry sketch, wooden teacher's ledge holding chalk sticks & felt duster, brass year plaque **`Class 10 · Chittorgarh`**.
  2. **Shiv Jyoti Senior Secondary School (`(13, 6)`) — Class 12 · Kota:**
     - Framed chalkboard (`school_board`) with clean physics/math formula strokes, stacked textbooks & compass geometry box beside ledge, amber plaque **`Class 12 · Kota`**.
  3. **LNMIIT Jaipur (`(20, 6)`) — B.Tech CCE · 2019–2023:**
     - Polished mahogany **graduation podium & brass crest trophy** (`trophy`), rolled diploma scroll with crimson ribbon, mini mortarboard cap detail, crimson plaque **`B.Tech CCE · 2019–2023`**.
- **Center Campus Reading Nook (`x: 5..11, y: 10..12`):**
  - Warm study table (`book_table` at `(7, 10)`) with open textbook, notebook, brass green-shade banker's lamp, wooden bench/sofa (`(4, 12)`), floor lamp (`(3, 10)`).
- **Elevator Lobby to Library (`x: 20..24, y: 9..13`):**
  - Aligned brushed-steel **`ELEVATOR · LIBRARY`** (`(22, 11)`) with warm brass call panel and tasteful signpost **`↑ Quiet Library · Floor 2`**.
- **Campus Details:** Trophy display ribbon along the north rail, potted ficus plants at `(2, 13)` and `(23, 3)`, alumni bulletin board with graduation photo hints, crisp crimson-and-gold woven center runner leading from the south entrance straight up to the Shiv Jyoti / LNMIIT plaques.

#### Unique Floor 1 NPCs
- `edu-guide` (**Alumni**) at `(15, 10)`: Varsity blue jacket, warm smile, backpack — *"Hind Zinc → Shiv Jyoti → LNMIIT. Take the elevator on the right to visit the quiet Library upstairs."*

---

### 2.5 Education Building · Floor 2 (`education` F2 — `26 × 16` tiles, Quiet University Library)

**Design Concept:** An atmospheric, hushed university reading hall — towering walnut bookcases packed with colorful clothbound spines, warm emerald-glass banker's lamps glowing over dark oak reading tables, hushed carpet runners to soften footsteps, and genuinely distinct people reading, researching, and writing inside.

#### Spatial Zoning Map
- **North Book Stacks (`tileX: 2, 5, 20, 23, tileY: 2`):** Flanking tall walnut bookshelves packed with varied book spine heights/colors (crimson, forest, ochre, navy, cream), leaving the exact center north wall (`x: 8..18`) completely clear for **`LIBRARY · FLOOR 2`** + `"Reading hall & study tables"`.
- **Side Book Stacks / Periodicals:** Compact rolling book return cart & magazine rack tucked neatly beside the east/west walls.
- **4 Quiet Reading Tables (`book_table` in symmetric 2×2 layout with wide aisles):**
  - `(7, 6)` — **NW Study Table:** Open hardcover algorithms textbook, yellow legal pad, glowing green banker's lamp, wooden pencil cup.
  - `(16, 6)` — **NE Study Table:** Dual open reference volumes, sleek laptop on low angle, warm mug of tea, brass reading lamp.
  - `(7, 11)` — **SW Study Table:** Stack of 3 clothbound books, spiral notebook, glasses case, glowing green lamp.
  - `(16, 11)` — **SE Study Table:** Architectural sketch sheet, fountain pen, bookmark ribbon hanging from hardcover.
- **Aligned Elevator Lobby (`(22, 11)`):** Identical brushed-steel **`ELEVATOR · F1`** returning down to Campus Hall.
- **Lighting:** Soft warm amber floor lamps (`(2, 8)`, `(23, 7)`), green radial task glows pooling directly from every banker's lamp across the dark oak tables, calm hushed dust motes floating through north window sunbeams.

#### Unique Library NPCs (Spaced Clearly Beside Tables — Zero Nameplate Overlap!)
| ID / Name | Tile | Facing | Appearance | Activity |
| --- | --- | --- | --- | --- |
| `lib-reader-1` (**Reader**) | `(4, 6)` | `right` | Sky-blue sweater, glasses, bun | Quietly reading hardcover notes at NW table |
| `lib-reader-2` (**Student**) | `(19, 6)` | `left` | Emerald cardigan, short hair, messenger bag | Highlighting textbooks at NE table |
| `lib-reader-3` (**Researcher**) | `(4, 11)` | `right` | Violet turtleneck, wavy hair, earrings | Taking notes at SW table |

---

### 2.6 Hobbies Lounge (`hobbies` — `26 × 16` tiles, Sports, Music & Culture Lounge)

**Design Concept:** A moody, cozy, personality-packed **evening loft lounge** — rich dark smoked-oak planks, exposed warm Edison string lights overhead, deep velvet zone rugs, neon accents, and **6 unmistakably distinct themed corners** arranged cleanly in a balanced 3×2 floor plan around a central sofa hearth.

#### 6 Systematic Themed Zones
1. **Zone 1 — Music Corner (`(5, 5)`, NW — Crimson/Rose Glow):**
   - Custom walnut **vinyl console + dual gold-woofer studio monitor speakers** (`vinyl_turntable`).
   - Spinning black LP record with red center label on turntable deck.
   - Color-coded vinyl record spines neatly racked below.
   - Subtle crisp pill label: **`MUSIC` / `Hip-Hop · Rock · Indie`** (plus mini acoustic wall foam panels & coiled headphones!).
2. **Zone 2 — Masala Chai Bar (`(13, 5)`, North-Center — Warm Amber Glow):**
   - Cozy brass-and-timber tea bar (`bar`) with copper **masala chai kettle** emitting gentle steam, glass jars of whole **cardamom, ginger, cloves, and tea leaves**, clay *kulhad* cups stacked on a tray, warm amber pendant light.
   - Label: **`MASALA CHAI` / `Speed boost!`** — interacting activates the chai boost!
3. **Zone 3 — Cricket Zone (`(21, 5)`, NE — Emerald Turf Glow):**
   - Dedicated indoor turf inlay rug (`cricket_corner`) with crisp painted white crease line!
   - **Three wooden wickets + bails**, angled **English willow cricket bat** with black rubber grip, stitched **crimson leather cricket ball**, tiny scoreboard plaque & kit bag accent.
   - Label: **`CRICKET ZONE` / `Player & fan`**.
4. **Zone 4 — Travel & Mountains Alcove (`(5, 10)`, SW — Sky/Glacier Glow):**
   - Crisp framed **layered mountain-peaks mural** (`mountain_poster`) with snow-capped summits, sky-to-sunset gradient, subtle backpack/trail-map side accent, warm brass frame spotlight.
   - Label: **`MOUNTAINS` / `Travel & peaks`**.
5. **Zone 5 — PlayStation Gaming Corner (`(13, 9)`, South-Center — PlayStation Electric Blue Glow):**
   - Wide sleek media console + **wall-wide glowing TV screen** + vertical white/black **PlayStation-inspired console tower** with its signature glowing **ice-blue LED strip**, two **DualSense controller accents** resting on the shelf, and a plush deep-navy lounge couch (`sofa` at `(13, 11)`) angled squarely at the TV!
   - Subtle blue emissive screen light washing across the floor rug in front of the couch.
   - Label: **`PLAYSTATION` / `Console gaming`** (clicking opens the Arcade hub!).
6. **Zone 6 — Anime & Sci-Fi Mini Screening Room (`(21, 10)`, SE — Magenta/Cosmic Violet Glow):**
   - Curved dark-bezel **cinema projection screen** (`cinema_screen`) displaying a ringed glowing sci-fi planet, shooting stars, and deep indigo-to-magenta cosmic gradient!
   - Soft ambient magenta bounce light pooling beneath the screen, plush velvet seating feel, subtle film-reel / poster aesthetic.
   - Label: **`ANIME & SCI-FI` / `Movies zone`**.

#### Lighting & NPC
- Overhead **warm amber Edison string lights** running cleanly across `y = 2.5`.
- Twin standing warm floor lamps (`(2, 5)`, `(23, 5)`), corner indoor plants (`(2, 13)`, `(23, 13)`).
- **`Host` NPC** at `(10, 7)` welcoming guests cleanly near the Chai Bar (*"Help yourself to chai! Every corner here has something Ketan enjoys outside code."*).

---

### 2.7 Arcade Hall (`arcade` — `26 × 16` tiles, Authentic Retro-Modern Neon Arcade)

**Design Concept:** Step into a genuine **90s-meets-modern Tokyo/indie arcade** — deep indigo-violet woven pattern carpet with neon pink & cyan trim lines, glowing upright wooden-and-acrylic arcade cabinets arranged in crisp sightlines, glowing CRT floor reflections, cozy waiting booths, and a bright **Prize Counter**.

#### Spatial Zoning Map
- **North Neon Cabinet Wall (`tileY: 5`, 5 Playable Upright Machines):**
  Every cabinet (`arcade_cab`) casts a soft glowing **neon reflection pool** onto the dark carpet directly in front of its coin door and displays a crisp marquee title + concise 2-word game note:
  1. **`SNAKE`** (`Classic grid`) at `(4, 5)` — Emerald marquee glow (`#34d399`)
  2. **`MEMORY MATCH`** (`Pair cards`) at `(9, 5)` — Hot-pink marquee glow (`#f472b6`)
  3. **`SPACE SHOOTER`** (`Arrow / WASD`) at `(13, 5)` — Electric-cyan marquee glow (`#5df0ff`)
  4. **`FLAPPER`** (`Space / Tap`) at `(17, 5)` — Neon-violet marquee glow (`#c084fc`)
  5. **`PLATFORMER`** (`Collect & stomp`) at `(22, 5)` — Sunset-orange marquee glow (`#fb923c`)
- **Center Focal Point — Prize Counter (`(13, 10)`):**
  - Golden glowing **`PRIZE COUNTER`** trophy station opening the full 5-game Arcade Hub.
- **Left & Right Lounge Booths (`y: 9..11`):**
  - Pair of sleek lounge tables (`(6, 9)`, `(19, 9)`) with tiny soda cup & token tray accents, flanked by padded booths/sofas (`(4, 11)`, `(8, 11)`, `(17, 11)`, `(21, 11)`).
- **Lighting & Mood:**
  - Dual neon wall strip tubes along the north ceiling (`#ec4899`) and wainscoting (`#38bdf8`).
  - Subtle floating magenta/cyan arcade dust sparkles.
  - Zero clutter blocking the central lane from entrance `(13, 14)` to Prize Counter `(13, 10)` and the north cabinet row.
- **NPC:** **`Arcade Host`** at `(9, 9)` (neon pink/mint outfit): *"Free play — no coins needed! Pick any cabinet along the north wall."*

---

### 2.8 Skills Building · Floor 1 & Floor 2 (`skills` — `28 × 17` tiles + Dedicated Full-Floor React View)

**Design Concept:** A refined, high-precision **R&D Architecture Lab** — deep slate-navy flooring with subtle glowing cyan circuit-bus inlays connecting stations symmetrically, server racks framing the north corners, clean collaboration seating, and an unmistakable **elevator signpost leading straight up to a full-floor dedicated Skills window (`SkillsFloorView`)**.

#### Floor 1 Layout (`28 × 17` tiles)
- **Top Row Interactive Domain Stations (`tileY: 6`, clean horizontal spacing):**
  1. **`LANGUAGES`** (`TS / JS / Python`) at `(6, 6)` — Amber glow
  2. **`FULLSTACK`** (`React / Node`) at `(11, 6)` — Sky-blue glow
  3. **`AI & AGENTS`** (`RAG / MCP / LangGraph`) at `(16, 6)` — Violet glow
  4. **`DATA & CLOUD`** (`DBs / Docker / AWS`) at `(21, 6)` — Emerald glow
- **Lower Lounge & Architecture Corner:**
  - Left side: `server` rack `(2, 3)`, `cabinet` `(2, 9)`, floor lamp `(4, 12)`, sofa `(8, 11)` + side table `(10, 11)`.
  - Center-right: Collaboration `meeting_table` `(17, 11)` with open laptops & architectural notes.
- **Elevator Bay (`(24, 11)`):**
  - Illuminated brushed-steel **`ELEVATOR · F2 (ALL SKILLS)`** surrounded by a crisp cyan floor frame.
  - Ground signpost text positioned cleanly at `(22.8, 13.7)`: **`↑ Full skills list upstairs`**.
- **NPC:** **`Guide`** at `(14, 9)`: *"Looking for the full stack? Ride the elevator on the right to open the full Floor 2 skills window."*

#### Floor 2 Layout — Dedicated Full-Floor View (`src/components/sections/SkillsFloorView.tsx`)
- **NOT a popup dialog modal!** Riding the elevator up transitions smoothly to a **full-bleed dedicated floor view** (`fixed inset-0 z-40`):
  - **Top Floor Header:** Clean `Skills · Floor 2` badge showing total category count (`9 areas`), **`Elevator to F1`** button (triggers the reverse animated elevator descent on Floor 1!), and **`City`** quick-exit button.
  - **Category Filter Strip:** Horizontal scrollable pill row (`All (51)`, `LANG`, `STACK`, `AI ARCH`, `AGENTS`, `TOOLS`, `DATA`, `CLOUD`, `EVENTS`, `WEB3`) with active color accent.
  - **Responsive 3-Column Card Grid:** Crisp individual cards for all 9 skill domains, each rendering color-coded header, count badge, and real brand/technology logo chips (`SkillChip`!).
  - **Mobile Usability:** Smooth vertical scroll, touch-friendly pill targets, clean dark/light theme support matching the active site theme.

---

### 2.9 Projects Studio (`projects` — `26 × 16` tiles, High-Craft Design & Engineering Gallery)

**Design Concept:** An architectural **museum-grade product studio** inspired by modern Tokyo/Copenhagen exhibition spaces — matte dark-charcoal slate floor (`#181f2c`), diffused skylight wash along the north wall, dramatic warm-white spotlight cones dropping onto each project podium, sleek minimalist credenzas, and uncluttered sightlines.

#### Spatial Zoning Map
- **North Exhibition Skylight Row (`tileY: 6`, 3 Hero Podiums):**
  1. **`WALKABLE PORTFOLIO`** at `(6, 6)` — Sky-blue rim glow (`Next.js · Phaser 3 · TypeScript`)
  2. **`BUG TRIAGE FLOW`** at `(13, 6)` — Rose-pink rim glow (`LangGraph · MCP · Human Review`)
  3. **`DOCS SYNC PIPELINE`** at `(20, 6)` — Soft-violet rim glow (`Gemini · Qdrant · GitHub Actions`)
- **Lower Studio Row (`tileY: 10`, 2 Focal Stations):**
  4. **`VOICE CALL ROUTER`** at `(8, 10)` — Amber rim glow (`Node.js · Python · Vapi · Deepgram`)
  5. **`FULL GALLERY`** trophy podium at `(18, 10)` — Emerald rim glow (opens complete gallery view)
- **Architectural Accents:**
  - Flanking sleek dark `server` monoliths at `(2, 3)` and `(23, 3)` with soft ticking cyan LEDs.
  - Warm brass standing floor lamps (`(3, 9)`, `(22, 9)`) softening the moody slate walls.
  - Low oak studio sample cabinets (`(3, 12)`, `(22, 12)`) holding tiny prototype models & reference books.
  - Twin corner architectural planters (`(2, 13)`, `(23, 13)`).
- **NPC:** **`Curator`** at `(13, 9)` (stylish gallery attire — crimson blazer, gold earrings, dark bun): *"Every podium opens a clean breakdown, stack, and link."*

---

### 2.10 About Me Loft (`hub` F1 & F2 — `24 × 15` tiles, Warm Personal Studio Loft)

**Design Concept:** Ketan's welcoming personal loft — sunlit honey-oak plank flooring, ocean-blue woven centerpiece rug, warm hearth glow along the north wall, curated books, espresso corner, and an aligned elevator up to the cozy mezzanine.

#### Floor 1 (`24 × 15` tiles)
- **`MY STORY` desk** at `(6, 6)` — warm oak desk with notebook, coffee cup, and concise bio modal trigger.
- **`FULL CV` screen** at `(12, 5)` — bright framed résumé display trigger.
- **Cozy Reading Corner:** Coffee table `(6, 9)` flanked by blue lounge sofas `(4, 11)` and `(8, 11)`, warm floor lamp `(3, 9)`.
- **Storage & Greenery:** Bookshelves `(5, 2)` and `(15, 2)` flanking north wall, wood credenza `(16, 12)`, 4 corner potted plants.
- **Aligned Elevator (`(20, 9)`):** **`ELEVATOR · F2`** leading up to the mezzanine.
- **NPC:** **`Host`** at `(15, 8)` welcoming visitors naturally.

#### Floor 2 (`24 × 15` tiles)
- Aligned **`ELEVATOR · F1`** at `(20, 9)`.
- **`FUN FACTS` trophy shelf** at `(8, 5)` and **`SAY HI` bar** at `(14, 5)` (triggers Contact modal).
- Cozy rooftop-loft seating (`sofa(7, 10)`, `table(10, 10)`, `sofa(13, 10)`), floor lamp `(3, 9)`, cabinet `(16, 12)`, shelf `(18, 2)`, corner plants.

---

## 3. NPC Uniqueness, Posture & Activity Guidelines

Every NPC inside the portfolio follows strict anti-clone rules:
1. **No two NPCs in the same room share the same combination of `(hairStyle, topColor, skinTone, accessory)`.**
2. **True 4-directional facing:** NPCs use `${base}_${dir}_${frame}` (`down`, `up`, `left`, `right`) so people behind desks look `down` toward guests, people seated at laptops/tables look `up` toward their screens/books, and people conversing across tables face each other in **side profile (`right` / `left`)**.
3. **Activity micro-signals (subtle, never noisy):**
   - Conversing pairs alternate tiny `•••` and `!` pips slowly (`1.6–2.4s` interval, never bouncing frantically).
   - Espresso machines and hot mugs emit **1–2 slow translucent steam curls** (`alpha 0.35 → 0`).
   - Conference rooms display a single calm glowing status indicator (`● LIVE`).
   - Working employees/students maintain quiet subtle breathing or typing cadence.
4. **Dialogue tone:** Max **1–2 natural sentences** per NPC. Sound like a real colleague, barista, librarian, or friend — never recite a resume bullet list.

---

## 4. Micro-Prop Surface Inventory Checklist (Zero Bare Tables!)

When upgrading or generating furniture sprites inside `src/game/systems/textures.ts`, verify that every surface category carries **authentic, lived-in tabletop details**:

| Furniture Sprite | Required Surface Props (Must Be Visible!) |
| --- | --- |
| `int_reception` | Tilted monitor, visitor sign-in pad, ceramic bud vase with stem, brass trim |
| `int_cafe_counter` | Espresso machine, grinder/register, glass pastry dome with baked goods, slatted oak front |
| `int_cubicle` | Dual monitors (distinct hues), frosted acoustic divider, keyboard, chair backrest |
| `int_coffee_machine` | Stainless espresso unit, indicator LEDs, stacked mugs (warm cream + rose) |
| `int_meeting_table` | Open laptops, notepad, chairs along back edge, walnut top grain |
| `int_book_table` | Open hardcover books, classic green banker's lamp, warm wood chairs |
| `int_table` | Open notebook/magazine, ceramic mug, flanking chairs |
| `int_cabinet` | Tiny potted succulent + vertical colored books on credenza top |
| `int_ps_station` | Wide TV screen, PS5-inspired tower with blue LED strip, controller accents |
| `int_cricket_corner` | Turf strip with painted crease, 3 stumps + bails, angled willow bat, red ball |
| `int_vinyl_turntable` | Turntable with spinning vinyl, dual gold-woofer speakers, stacked record spines |
| `int_mountain_poster` | Framed layered mountain peaks, snow caps, blue-to-gold sky gradient |
| `int_cinema_screen` | Ringed sci-fi planet, cosmic gradient, shooting stars, magenta bezel |
| `int_school_board` | Timber-framed green chalkboard with chalk line notes & simple emblem |
| `int_elevator` | Brushed steel double sliding doors, lit up/down indicator arrows, brass call button panel |
| `int_arcade_cab` | Glowing marquee header, bright CRT screen, joystick & colored buttons, coin slot |
| `int_lamp_floor` | Tapered warm fabric shade casting radial amber bounce pool |
| `int_clock` | Crisp dark bezel, white face, clean clock hands (never placed on top of a window!) |

---

## 5. Memory Budget, Culling & Mobile Responsiveness Checklist

Because mobile visitors represent the majority of traffic, every interior upgrade must stay lightweight:

1. **Lazy Texture Loading:** Register every interior sprite key inside `INTERIOR_TEXTURE_KEYS`. Load on entering `InteriorScene` and defer removal via `setTimeout(..., 80)` after `SHUTDOWN` leaves the active render pass (never call `releaseInteriorTextures` synchronously during teardown).
2. **Ambient Particle Caps:** Cap dust motes / steam wisps at `<= 6` on mobile (`innerWidth < 768`) and `<= 12` on desktop.
3. **Device Pixel Ratio Cap:** Keep canvas DPR capped safely for mobile GPUs (`createGame.ts`).
4. **Static Fixed Camera:** Zero per-frame camera interpolation or follow math inside interiors (`stopFollow()`, `removeBounds()`). Resize listener recomputes `zoom = Math.min(usableW / roomW, usableH / roomH)` cleanly on orientation change.
5. **Touch Targets & Zero Key Hints on Mobile:** Never show `Press E`, `WASD`, `Shift`, or `BACKSPACE` on touch/compact screens (`src/lib/input.ts`). Every button inside `SkillsFloorView`, `InteractiveGuide`, and `InteractPrompt` stays at least `32–40px` tall on touch screens.
6. **Zero Console Errors:** Verify cleanly in Chrome DevTools / live QA with zero uncaught errors, zero React hydration mismatches, and zero broken asset requests.

---

## 6. Recommended Phased Implementation Order

If implementing further upgrades beyond the current live baseline, execute in small, verifiable phases:

1. **Phase 1 — Surface Micro-Detailing & 3D CGI Polish:**
   - Upgrade `int_cubicle` into **4 distinct sprite variants** (`int_cubicle_dev`, `int_cubicle_design`, `int_cubicle_ai`, `int_cubicle_qa`) with unique monitor graphics, clutter, and chair colors.
   - Add **Conference Room TV (`int_conf_tv`)**, **ceiling projector + faint light beam**, **water cooler (`int_water_cooler`)**, and **office printer (`int_printer`)** to `Work HQ · Floor 2`.
   - Upgrade `int_table` into **3 distinct cafe table variants** (`int_cafe_laptop`, `int_cafe_sketch`, `int_cafe_coffee_pair`) so Contact Cafe tables never look repeated.
2. **Phase 2 — Living Micro-Animations Inside Buildings:**
   - Add subtle **rising steam wisps** on espresso machines and hot cups inside **Contact Cafe**, **Work HQ Pantry**, and **Hobbies Masala Chai Bar**.
   - Add a **gentle server-walk loop** for the Cafe Server carrying a tray between the pickup counter and right tables.
   - Add subtle **head/shoulder typing** cadence for seated office workers and **page-turn bob** for Library readers.
   - Add a gentle **vinyl disc spin** gleam on the Hobbies Music turntable and subtle **CRT flicker** pulse on Arcade screens.
3. **Phase 3 — Interactive Environmental Storytelling:**
   - Clicking/tapping the **Work HQ F2 Conference TV** opens a clean mini architectural slide/project teaser card.
   - Clicking/tapping the **Contact Cafe Menu Board** shows Ketan's 4 consulting "menu items" (Backend & APIs, AI & Automation, Frontend & Product, MVPs & Advisory).
   - Clicking/tapping the **Education F1** chalkboards highlights the exact milestone (`Hind Zinc School` / `Shiv Jyoti School` / `LNMIIT Jaipur`).
4. **Phase 4 — Full Cross-Device QA Pass:**
   - Run `npm run typecheck && npm test && npm run build`.
   - Visually verify **all 7 buildings + all upper floors** on both `1440×900` desktop and `390×844` mobile in **both Day (light) and Night (dark) themes**.
   - Confirm zero clipped walls, zero overlapping labels, smooth elevator door animations, clean Skills Floor 2 full-screen view, and **0 app console errors**.

---

## 7. Quick Reference: Acceptance Criteria Matrix

| Area | Must Pass Before Marking Done |
| --- | --- |
| **Visual Depth** | 32-bit HD + 3D CGI depth cues (AO strips, contact shadows, 3/4 extrusion, glass reflections, radial light pools) |
| **Zero Filler** | Every prop has a real functional role; zero clone workspaces or bare tables |
| **Work HQ F1** | Centered reception + Receptionist + backlit feature wall (no text behind head), all 5 companies w/ official logos & dates behind reception, elevator on right |
| **Work HQ F2** | Private manager cabin w/ dressed desk, 4 unique cubicles, glass conference room w/ TV + projector + roundtable + live meeting NPCs, active coffee pantry, printer/mail nook |
| **Contact Cafe** | Working third-wave cafe: espresso bar + pastry case + menu board + Barista + Server + laptop workers + friends table + reader + CV corner |
| **Education F1 & F2** | Hind Zinc (10th), Shiv Jyoti Kota (12th), LNMIIT Jaipur (B.Tech CCE); Floor 2 quiet Library w/ books, lamps, and studying NPCs |
| **Hobbies Lounge** | 6 clear zones: Music (Hip-Hop/Rock/Indie), Masala Chai, Cricket, Mountains/Travel, PlayStation, Anime & Sci-Fi |
| **Arcade Hall** | 5 upright neon playable machines w/ heart lives + clear info + prize counter + booths + host |
| **Skills F1 & F2** | Floor 1 signposts elevator up; Floor 2 opens dedicated full-floor `SkillsFloorView` (NOT a popup modal!) with 9 categories, logos, filters & return elevator |
| **Projects Studio** | Museum-grade gallery with spotlighted podiums, server monoliths, sample cabinets, and Curator |
| **Viewport & Controls** | Fixed non-scrolling 100%-width interior between HUDs on desktop & mobile; zero desktop key hints on touch |
| **Elevators** | Open → walk in → close → transition → open → step out → close, input-locked safely |
| **NPCs** | Distinct appearances, true 4-directional facing, natural short dialogue (no AI slop) |
| **Performance & Tests** | Lazy textures unloaded on exit, SSR-safe `textures.ts`, `typecheck` + `vitest` + `next build` all green, 0 console errors |

---

## 8. File-by-File Mapping Cheat Sheet

| Concern | Primary Files |
| --- | --- |
| Interior room layouts, stations, decor, NPCs | `src/data/interiors.ts` |
| Procedural HD/CGI furniture, logos, 4-dir NPCs | `src/game/systems/textures.ts` |
| Room rendering, lighting, shadows, elevators, camera | `src/game/scenes/InteriorScene.ts` |
| Full-floor Skills Floor 2 view (not a modal) | `src/components/sections/SkillsFloorView.tsx` |
| Dismissible in-world Guide companion | `src/components/hud/InteractiveGuide.tsx` |
| Bottom interact & exit bar (side-by-side layout) | `src/components/hud/InteractPrompt.tsx` |
| Portfolio facts, education history, hobbies, copy | `src/data/portfolio.ts` |
| Typed events & state bridge | `src/game/events.ts`, `src/store/useGameStore.ts`, `src/components/GameCanvas.tsx` |
| Data & collision safety tests | `src/__tests__/portfolio.test.ts` |
| Agent rules & domain skills | `AGENTS.md`, `.agents/skills/building-interiors/SKILL.md`, `.agents/skills/human-copywriting/SKILL.md` |

---

## 9. Room-by-Room Exact Spatial Coordinate Reference (Current Grid)

Use these exact tile coordinates as the baseline blueprint when refining sprites, lighting pools, and micro-details so nothing breaks walkability or collides with doorways/elevators:

### 9.1 `Work HQ · Floor 1` (`28 × 17`)
- `exitTile`: `(14, 15)` | `spawnTile`: `(14, 14)`
- `elevator` (`F1 → F2`): `(24, 12)`
- `reception` desk (3-tile solid `13..15`): `(14, 12)` | `Receptionist`: `(14, 11)`
- Company Desk 1 (`SEPHORA`, `Nov 2025 – Present`): `(6, 5)` | Logo: `int_logo_sephora`
- Company Desk 2 (`DASHCLICKS`, `Jan 2025 – Oct 2025`): `(14, 5)` | Logo: `int_logo_dashclicks`
- Company Desk 3 (`RESOURCEPLAN`, `Feb 2024 – Dec 2024`): `(22, 5)` | Logo: `int_logo_resourceplan`
- Company Desk 4 (`ZELTALABS`, `Dec 2022 – Feb 2024`): `(10, 8)` | Logo: `int_logo_zeltalabs`
- Company Desk 5 (`DEMONS`, `Nov 2021 – Nov 2022`): `(18, 8)` | Logo: `int_logo_demons`
- Waiting lounge: `sofa` `(5, 13)`, `lamp_floor` `(3, 13)`, `(21, 13)`, `server` `(2, 3)`, `(25, 3)`, `plant` `(2, 14)`, `(25, 14)`, `(10, 12)`, `(18, 12)`

### 9.2 `Work HQ · Floor 2` (`28 × 17`)
- `elevator` (`F2 → F1`): `(24, 12)` (aligned vertically with F1!)
- Manager Cabin (NW): `desk` `(5, 5)`, `cabinet` `(2, 3)`, `plant` `(8, 3)`, `Lead` `(5, 6)`
- Cubicle Bay (Center 2×2):
  - NW Cubicle A: `(11, 8)` | `Engineer` `(11, 9)`
  - NE Cubicle B: `(15, 8)` | `Designer` `(15, 9)` *(recommended micro-slot)*
  - SW Cubicle C: `(11, 11)` | `Researcher` `(11, 12)` *(recommended micro-slot)*
  - SE Cubicle D: `(15, 11)` | `DevOps` `(15, 12)`
- Conference Room (NE): `meeting_table` `(21, 6)` (3-tile solid `20..22`), `plant` `(25, 3)`, `Meeting` `(20, 5)`, `PM` `(22, 7)`
  - Recommended additions: north-wall `int_conf_tv` at `(21.5, 1.1)` + ceiling projector beam aimed north from `(21.5, 8.2)`
- Pantry & Coffee (SW): `coffee_machine` `(4, 12)`, `table` `(7, 13)`, `Break` `(4, 13)`, `plant` `(2, 14)`
- Circulation Spine: open horizontal corridor at `y: 9..10` and vertical corridor at `x: 17..18`

### 9.3 `Contact Cafe` (`26 × 16`)
- `exitTile`: `(13, 14)` | `spawnTile`: `(13, 12)`
- Central Service Counter (`cafe_counter`, 3-tile solid `12..14`): `(13, 6)` | `Barista`: `(13, 5)`
- Espresso / Chai side bar: `(5, 6)`
- CV / Contact kiosk screen: `(21, 6)`
- Left Window Work Tables: `(5, 10)` (`Guest`/Dev), `(9, 10)` (Designer)
- Right Seating Tables: `(17, 10)` (Friends catching up), `(21, 10)` (Reader)
- Ambient fixtures: `lamp_floor` `(2, 8)`, `(23, 8)`, `plant` `(2, 3)`, `(23, 3)`, `(2, 13)`, `(23, 13)`
- Wall fixtures: panoramic windows at `0.24` and `0.76`, wall clock at `0.105` (no plaques inside windows!), string lights along `y = 2.4`

### 9.4 `Education · Floor 1` (`26 × 16`) & `Library · Floor 2` (`26 × 16`)
- F1 `exitTile`: `(13, 14)` | `spawnTile`: `(13, 12)` | `elevator`: `(22, 11)`
- F1 Milestones: `HIND ZINC SCHOOL` `(5, 6)`, `SHIV JYOTI SCHOOL` `(13, 6)`, `LNMIIT JAIPUR` `(20, 6)`
- F1 Flanking Bookshelves: `(2, 2)`, `(5, 2)`, `(20, 2)` (center wall kept 100% open for title/subtitle!)
- F1 Reading Corner: `book_table` `(7, 10)`, `lamp_floor` `(3, 10)`, `sofa` `(4, 12)`, `Alumni` `(15, 10)`
- F2 `elevator`: `(22, 11)`
- F2 Flanking Bookshelves: `(2, 2)`, `(5, 2)`, `(20, 2)`, `(23, 2)`
- F2 Study Tables (`book_table`): `(7, 6)`, `(16, 6)`, `(7, 11)`, `(16, 11)`
- F2 Readers (clear of tables!): `Reader` `(4, 6)`, `Student` `(19, 6)`, `Researcher` `(4, 11)`

### 9.5 `Hobbies Lounge` (`26 × 16`)
- `exitTile`: `(13, 14)` | `spawnTile`: `(13, 12)`
- Row 1 (`y: 5`): `MUSIC` `(5, 5)`, `MASALA CHAI` `(13, 5)`, `CRICKET ZONE` `(21, 5)`
- Row 2 (`y: 9..10`): `MOUNTAINS` `(5, 10)`, `PLAYSTATION` `(13, 9)` (couch at `(13, 11)`), `ANIME & SCI-FI` `(21, 10)`
- Lighting & Greenery: `lamp_floor` `(2, 5)`, `(23, 5)`, `plant` `(2, 13)`, `(23, 13)`, `Host` `(10, 7)`

### 9.6 `Arcade Hall` (`26 × 16`)
- `exitTile`: `(13, 14)` | `spawnTile`: `(13, 12)`
- North Machine Row (`y: 5`): `SNAKE` `(4, 5)`, `MEMORY MATCH` `(9, 5)`, `SPACE SHOOTER` `(13, 5)`, `FLAPPER` `(17, 5)`, `PLATFORMER` `(22, 5)`
- Prize Counter: `(13, 10)` | `Arcade Host`: `(9, 9)`
- Seating Booths: `table` `(6, 9)`, `(19, 9)`, `sofa` `(4, 11)`, `(8, 11)`, `(17, 11)`, `(21, 11)`

### 9.7 `Skills Lab · Floor 1` (`28 × 17`) & `Floor 2` (`SkillsFloorView`)
- F1 `exitTile`: `(14, 15)` | `spawnTile`: `(14, 13)` | `elevator`: `(24, 11)`
- F1 Core Pods (`y: 6`): `LANGUAGES` `(6, 6)`, `FULLSTACK` `(11, 6)`, `AI & AGENTS` `(16, 6)`, `DATA & CLOUD` `(21, 6)`
- F1 Signpost: `(22.8, 13.7)` — `"↑ Full skills list upstairs"`
- F2: Full-bleed `SkillsFloorView` component (`fixed inset-0 z-40`), 9 categories, filter pills, `Elevator to F1` return button

### 9.8 `Projects Studio` (`26 × 16`)
- `exitTile`: `(13, 14)` | `spawnTile`: `(13, 12)`
- North Exhibition Row (`y: 6`): `WALKABLE PORTFOLIO` `(6, 6)`, `BUG TRIAGE FLOW` `(13, 6)`, `DOCS SYNC PIPELINE` `(20, 6)`
- Lower Studio Row (`y: 10`): `VOICE CALL ROUTER` `(8, 10)`, `FULL GALLERY` `(18, 10)`
- Studio Props: `server` `(2, 3)`, `(23, 3)`, `lamp_floor` `(3, 9)`, `(22, 9)`, `cabinet` `(3, 12)`, `(22, 12)`, `plant` `(2, 13)`, `(23, 13)`, `Curator` `(13, 9)`

---

## 10. Copy & Tone Prompt Rules for Every Room

When writing or editing any visible text inside buildings:
- **Maximum 3–5 words** for station titles and zone signs.
- **Maximum 1–2 short sentences** for NPC greetings and dialogue.
- **Banned words:** *leveraging, spearheading, harnessing, delving, empowering, revolutionizing, game-changing, next-gen, seamless, synergy, holistic, elevate, unlock.*
- **No repetition:** Never echo the north-wall room title inside the reception wall, NPC dialogue, and bottom banner simultaneously.
- **Consistent date format:** `Mon YYYY – Mon YYYY` (or `Mon YYYY – Present`).

---

## 11. Sprite & Texture Engineering Specifications (2× / 3× HD Canvas Pipeline)

When upgrading existing props or authoring new CGI-shaded sprites inside `src/game/systems/textures.ts`, follow this deterministic canvas recipe so every building stays visually consistent across Day and Night modes:

### 11.1 Standard Canvas Sizes & Origin Rules
| Texture Key | Canvas (`w × h` @ `2×`) | World Footprint (tiles) | Origin | Solid Tiles |
| --- | --- | --- | --- | --- |
| `int_desk` | `28 × 22` | `1.75 × 1.38` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_cubicle_dev` | `32 × 26` | `2.0 × 1.62` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_cubicle_design` | `32 × 26` | `2.0 × 1.62` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_cubicle_ai` | `32 × 26` | `2.0 × 1.62` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_cubicle_qa` | `32 × 26` | `2.0 × 1.62` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_reception` | `46 × 24` | `2.88 × 1.50` | `(0.5, 0.88)` | `3` (`tileX ± 1`) |
| `int_cafe_counter` | `46 × 26` | `2.88 × 1.62` | `(0.5, 0.88)` | `3` (`tileX ± 1`) |
| `int_meeting_table` | `44 × 24` | `2.75 × 1.50` | `(0.5, 0.88)` | `3` (`tileX ± 1`) |
| `int_book_table` | `40 × 24` | `2.50 × 1.50` | `(0.5, 0.88)` | `3` (`tileX ± 1`) |
| `int_conf_tv` | `44 × 20` | `2.75 × 1.25` | `(0.5, 0.50)` | `0` (wall-mounted) |
| `int_coffee_machine` | `30 × 24` | `1.88 × 1.50` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_water_cooler` | `16 × 26` | `1.00 × 1.62` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_printer` | `22 × 22` | `1.38 × 1.38` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_menu_board` | `40 × 18` | `2.50 × 1.12` | `(0.5, 0.50)` | `0` (wall-mounted) |
| `int_ps_station` | `36 × 26` | `2.25 × 1.62` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_cricket_corner` | `28 × 24` | `1.75 × 1.50` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_vinyl_turntable` | `32 × 24` | `2.00 × 1.50` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_mountain_poster` | `34 × 24` | `2.12 × 1.50` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_cinema_screen` | `38 × 24` | `2.38 × 1.50` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_school_board` | `40 × 22` | `2.50 × 1.38` | `(0.5, 0.88)` | `1` (`tileX`) |
| `int_elevator` | `28 × 32` | `1.75 × 2.00` | `(0.5, 0.85)` | `0` (walkable portal) |
| `int_arcade_cab` | `20 × 28` | `1.25 × 1.75` | `(0.5, 0.85)` | `1` (`tileX`) |

### 11.2 6-Step Shading Formula for Every 32-Bit + 3D CGI Prop
Apply these 6 passes in order inside every canvas draw function:
1. **Contact Shadow Pass:** Soft elliptical dark shadow (`#0f172a`, alpha `0.26–0.34`) slightly wider than base and offset `+1.5px X, +1px Y`.
2. **Base Extrusion Pass:** Draw front vertical skirt darker than top face (linear gradient top → bottom ending near `#0f172a` tint).
3. **Top Surface Pass:** Draw horizontal lit plane using a 3-stop diagonal gradient matching the **35° top-left key light**.
4. **Crisp Silhouette Outline Pass:** `0.65–1.0px` dark outline in a harmonized dark tone of the material (`#2b1204` for wood, `#090d16` for steel/slate, never muddy pure gray).
5. **Micro-Detail & Storytelling Pass:** Wood grain lines, drawer pulls, brass screws, steam vents, stitched seams, glowing LED pixels, screen graphics, paper creases, tiny plants.
6. **Specular Rim Highlight Pass:** Thin `0.6–0.9px` bright edge (`rgba(255,252,240,0.28–0.45)`) along top-left faces and curved rims to give unmistakable 3D CGI tactility.

### 11.3 Glass & Reflection Overlay Recipe
For any glass partition (`Work HQ` cabin, conference room, Skills server enclosure):
- Vertical anodized-aluminum posts (`#475569` core + `#cbd5e1` inner rim, `2.5px` wide).
- Translucent tint pane (`#bae6fd`, alpha `0.18`).
- Soft frosted privacy stripe across middle third (`#e2e8f0`, alpha `0.24`).
- Diagonal `45°` specular sheen ribbons (`#ffffff`, alpha `0.22`) clipped neatly inside the glass pane.

---

## 12. Day vs. Night Theme Lighting Tuning Per Building

Every building must look intentional and legible in **both Light (Day) and Dark (Night)** modes:

| Building | Day Mode (`light`) Atmosphere | Night Mode (`dark`) Atmosphere |
| --- | --- | --- |
| **Work HQ F1** | Bright natural window shafts across lobby; warm cove glow behind reception | Deep slate-navy ambience; backlit brass reception wall & elevator arrows shine clearly |
| **Work HQ F2** | Crisp daylight office glow; subtle blue TV wash inside Conference Room | Cozy late-evening startup glow; bright dual monitors, green banker lamp, warm pantry light |
| **Contact Cafe** | Sun-drenched espresso bar; golden shafts crossing wooden laptop tables | Intimate evening coffeehouse; glowing Edison string lights & warm amber table pools |
| **Education F1** | Airy warm campus limestone hall with bright daylight windows | Soft warm museum-style spotlights highlighting the 3 school/college boards |
| **Library F2** | Warm daylight + soft green banker's lamps | Atmospheric hushed study glow; green & amber reading pools stand out against dark oak |
| **Hobbies Lounge** | Cozy smoked-oak lounge with balanced warm light | Peak evening vibe: PlayStation blue LED, cinema magenta bounce, string-light amber |
| **Arcade Hall** | Neon-trimmed dark hall (stays moody even in Day mode!) | Full vibrant neon dancefloor glow, bright cabinet marquees, pink/cyan rim wash |
| **Skills F1** | Clean slate R&D lab with crisp cyan circuit bus | High-contrast cyber lab with glowing cyan bus lines & blinking server LEDs |
| **Projects Studio** | Minimalist daylight museum gallery with white spotlights | Dramatic dark exhibition hall with focused warm-white podium cones |
| **About Me Loft** | Sunlit honey-oak personal studio | Warm evening loft with hearth glow & standing amber lamps |

---

## 13. Elevator Animation State Machine Specification

To guarantee smooth, bug-free multi-storey transitions on every device:

```
[IDLE]
  │ player steps on elevator tile (after cooldown) OR presses E / taps elevator
  ▼
[OPENING_OUT] (220ms) — lock input (`isSwitchingFloor = true`), hide hero ring & arrow, slide doors apart ±14.2px
  ▼
[ENTERING] (260ms) — face MC toward shaft (`right`), tween `(x, y)` to shaft center & fade alpha → 0.25
  ▼
[CLOSING_OUT] (220ms) — slide doors shut to ±4.8px, play subtle lift chime (`retroAudio.warp()`)
  ▼
[FLOOR_SWAP]
  • If `skills` F1 → F2: emit `skills:floorOpen(true)` (opens full-screen `SkillsFloorView`!)
  • Otherwise: fade camera (160ms) → `scene.restart({ zoneId, floor: targetFloor, viaElevator: true })`
  ▼
[OPENING_IN] (220ms) — spawn MC hidden inside shaft, slide destination doors apart ±14.2px
  ▼
[EXITING] (260ms) — fade MC alpha → 1, face `left`, tween out to `centerX - 24px` lobby landing tile
  ▼
[CLOSING_IN] (220ms) — slide doors shut, restore hero ring & arrow
  ▼
[IDLE] — unlock input (`isSwitchingFloor = false`), set `stairCooldownUntil = Date.now() + 900`
```

Edge cases to preserve:
- Never trigger the elevator while `pausedByModal` or `isExiting` is `true`.
- When returning from `SkillsFloorView` via **`Elevator to F1`**, close the React view and emit `skills:returnToF1` so `InteriorScene` runs `[OPENING_IN] → [EXITING] → [CLOSING_IN]` seamlessly.
- Never allow `EXIT TO CITY` while doors are mid-animation (`isSwitchingFloor` guard in `exitToCity()`).

---

## 14. In-World Guide Companion Behavior Matrix

The minimalistic companion guide (`src/components/hud/InteractiveGuide.tsx`) helps first-time visitors navigate effortlessly without blocking the screen:

| Player State | Concise Guide Message | Primary Action |
| --- | --- | --- |
| Outdoors, just arrived | `"Start with Work HQ — I'll take you right to the door."` | `Go to Work HQ` |
| Outdoors, near any building | `"Press E to step inside."` / `"Tap Enter to step inside."` | `Enter` |
| Inside **Work HQ F1** | `"Meet the receptionist, check the 5 desks, or ride the elevator up."` | *(compact status only)* |
| Inside **Work HQ F2** | `"Check the cabin, cubicles, conference room, and pantry."` | *(compact status only)* |
| Inside **Contact Cafe** | `"Order at the counter to send a message, or check the CV board."` | *(compact status only)* |
| Inside **Education F1** | `"View schools here, or ride the elevator up to the library."` | *(compact status only)* |
| Inside **Skills F1** | `"Take the elevator up to see all skills on Floor 2."` | *(compact status only)* |
| Inside **Skills F2 (`SkillsFloorView`)** | Guide auto-hides so full-floor Skills view stays 100% uncluttered | `Elevator to F1` |
| All buildings visited | `"You've visited every building. Try the Arcade or say hi!"` | `Go to Contact` |
| Dismissed via `×` | Collapses to tiny **`Guide X/7`** pill in corner (1 tap to reopen) | Reopen |

---

## 15. Ambient Micro-Animations & Living Sound Design

Keep animations GPU-light and subtle — alive without becoming distracting:

### 15.1 Motion Table
| Element | Motion Pattern | Mobile Cap / Perf Note |
| --- | --- | --- |
| Espresso Machine & Hot Mugs | 1–2 tiny translucent steam puffs rising `12px` over `1.8s` | Disable extra curls `< 768px` |
| Work HQ F1 Reception Backlight | Ultra-gentle sinusoidal alpha breath (`0.20 ↔ 0.27`, `4s` cycle) | Zero layout cost |
| Conference Room TV | Subtle scan/glow pulse + tiny live red/green status LED | `<= 1` rect |
| Conference Projector Beam | Faint diagonal beam cone breathing gently (`alpha 0.05 ↔ 0.09`) | Desktop only |
| Hobbies Vinyl Turntable | Tiny rotating white sheen tick on LP surface | `1` graphic |
| Hobbies PlayStation Tower | Calm ice-blue LED breath (`alpha 0.65 ↔ 1.0`) | `1` rect |
| Hobbies Anime/Sci-Fi Screen | Subtle shooting star streak every `5–8s` | Low frequency |
| Arcade Marquee Pools | Alternating pink/cyan/emerald gentle bounce pulse | Reuse `fx_glow` sprite |
| Cafe Server NPC | Smooth 2-waypoint delivery pause loop (`(15, 7)` ↔ `(18, 9)`) | Uses 4-dir sprites |
| Dust Motes / Sparkles | Slow upward drift inside window shafts | `<= 6` mobile / `<= 12` desktop |

### 15.2 Audio Cues (Respecting Existing Mute Toggle)
- `retroAudio.click()` — elevator button press, guide navigation click
- `retroAudio.warp()` — soft lift arrival chime & room door transition
- `retroAudio.chai()` — warm pour chime at Contact Cafe espresso bar & Hobbies Masala Chai Bar
- `retroAudio.interact()` — gentle tactile click opening a desk/project/education/skill station
- `retroAudio.step()` — subtle softened indoor footstep cadence (`0.28s` interval)

---

## 16. Contact Cafe Table-by-Table Micro-Storytelling Reference

Every single seat inside **Contact Cafe** must tell a believable mini-story:

| Table | Coordinate | Table Shape & Size | Exact Props on Tabletop | Under-Table / Adjacent Detail | Occupant Story |
| --- | --- | --- | --- | --- | --- |
| **Table 1 (Window Work)** | `(5, 10)` | Round oak `28×22` | Open silver laptop (code glow), sage ceramic latte mug, small ruled notebook + pen | Black canvas backpack leaning beside chair, power cord running to west baseboard | Remote software developer focusing during morning rush |
| **Table 2 (Creative)** | `(9, 10)` | Square oak `28×22` | Drawing tablet + stylus, iced coffee with straw, tiny succulent pot, over-ear headphones | Mustard tote bag beside chair leg | Product designer sketching mobile layouts |
| **Table 3 (Catch-Up)** | `(17, 10)` | Round oak `30×22` | Two white cappuccinos, shared flaky croissant on small plate, 2 face-down phones, tiny glass candle | Light shopping bag tucked neatly under table | Two friends debating tech & weekend plans |
| **Table 4 (Quiet Read)** | `(21, 10)` | Round oak `28×22` | Open thick paperback, tortoiseshell glasses, espresso demitasse + sparkling water glass | Woven scarf draped loosely over chair back | Afternoon reader enjoying quiet corner light |
| **Espresso Counter** | `(13, 6)` | Curved slatted bar `46×26` | 2-group espresso machine, burr grinder, pour-over V60, POS register, tip jar, glass pastry case | Rubber anti-fatigue mat behind counter, two pickup cups on right corner | Barista taking orders & pulling shots |
| **Chai & Cold Brew Bar** | `(5, 6)` | Compact wood bar `26×20` | Brass masala kettle, spice tins, syrup pumps, stack of clay *kulhads* | Chalk mini-menu card (`ESPRESSO`) | Self-serve boost station for visitors |
| **Career / CV Corner** | `(21, 6)` | Minimalist kiosk `24×26` | Framed digital résumé screen, neat wooden brochure tray | Pinned community note cards (GitHub, LinkedIn, Email) | Fast recruiter download & contact links |

---

## 17. Work HQ Floor 2 Detailed Object Checklist

Ensure zero empty or generic corners on the active corporate floor:

- **Manager Cabin (`x: 1..8, y: 2..8`):**
  - Executive walnut desk (`46×24`): ultra-wide curved monitor, open silver laptop, leather planner, brass fountain pen, ceramic mug on coaster, brass lamp, wireless phone charger, small succulent.
  - Back wall: walnut credenza with vertical colored binders, framed award plaque, glass water carafe.
  - Glass partition wall: aluminum mullions, waist-height frosted band, 2-tile sliding door opening to main corridor.
  - Guest chairs: 2 minimalist charcoal seats facing the manager desk.
- **Conference Room (`x: 17..26, y: 2..9`):**
  - Oval walnut roundtable (`62×32`) with brushed-steel center cable grommet & speakerphone puck.
  - Tabletop items: 3 open laptops, 2 spiral pads + pens, 1 water pitcher + 3 glasses, mint bowl.
  - North display wall: **75-inch Conference TV** showing crisp sprint architecture slide.
  - Ceiling: matte-white **projector** aimed north with faint diagonal light beam.
  - Door trim: illuminated `● LIVE` status indicator beside the sliding glass entry.
  - East wall: dry-erase whiteboard covered in tiny colored sticky notes & diagram arrows.
- **4 Personalized Cubicles (`x: 9..16, y: 7..13`):**
  - **A (Backend):** Dual vertical+horizontal monitors, terminal logs, mechanical keyboard, steel bottle, Rubik's cube, slate hoodie on chair.
  - **B (Design):** Color-accurate wide display, UI wireframe cards, drawing tablet, Pantone swatch card fan, matcha mug, pink tote bag.
  - **C (AI/ML):** Laptop on riser + graph display, highlighted printed papers, coiled cable, cork pin-up strip, navy vest.
  - **D (DevOps/QA):** Wide CI/uptime display, sticky-note checklist, tiny rubber duck mascot, iced coffee, Bluetooth speaker, orange backpack.
- **Coffee Pantry (`x: 2..8, y: 11..15`):**
  - Stainless bean-to-cup espresso machine, mini-fridge, electric kettle, mug stack, coffee bean jar, sugar caddy.
  - High-top round break table with 2 stools and napkin holder.
  - Water cooler with visible blue jug, microwave shelf, small fruit bowl, recycling bin pair.
- **Print & Utility Alcove (`x: 22..26, y: 13..15`):**
  - Compact network printer/scanner with blue status LED & paper tray, recycling bin pair, umbrella stand.

---

## 18. Visual QA Verification Script (Run After Any Interior Change)

1. Run `npm run typecheck && npm test && npm run build` — require **0 errors** and **14/14+ tests passing**.
2. Start production server cleanly (`npm run start -- -p 3456`).
3. Verify on **Desktop (`1440×900`)** AND **Mobile (`390×844`)** in **both Day and Night modes**:
   - **Work HQ F1:** Reception wall backlit cleanly with zero text behind Receptionist; all 5 official logos legible with crisp padding & exact from–to dates; elevator doors animate open → enter → close smoothly.
   - **Work HQ F2:** Cabin, 4 cubicles, conference room (TV, projector beam, roundtable, live meeting NPCs), coffee pantry, and aligned elevator all unobstructed and walkable.
   - **Contact Cafe:** Warm string lights, espresso bar + pastry case, Barista, coffee patrons, zero wall plaque overlap against north windows.
   - **Education F1 & Library F2:** All 3 chronological milestones (`Hind Zinc 10th`, `Shiv Jyoti 12th`, `LNMIIT Jaipur B.Tech CCE`) clear of bookshelves; Library F2 reading tables & 3 readers cleanly spaced.
   - **Hobbies Lounge:** All 6 zones clearly separated (`Music`, `Masala Chai`, `Cricket`, `Mountains`, `PlayStation`, `Anime & Sci-Fi`).
   - **Arcade Hall:** 5 playable cabinets, pixel **heart lives** (never numbers!), prize counter, booths, zero clipping.
   - **Skills F1 & F2:** Signpost readable; riding elevator opens dedicated full-screen `SkillsFloorView` (NOT a modal!), filters work, `Elevator to F1` plays arrival animation cleanly.
   - **Projects Studio:** Spotlighted podiums, clear gallery walkways, Curator NPC.
   - **Viewport Check:** Every room stays **completely fixed** (never follows MC movement) and spans **100% width with auto height** between HUDs on both desktop and mobile.
   - **Exit Check:** `EXIT TO CITY (BACKSPACE)` and `E Exit to Map` sit cleanly side-by-side with zero overlap on `EXIT TO MAP`.
   - **Console Check:** **0** uncaught app errors or React hydration warnings (ignore unrelated browser extension logs or local `/_vercel/insights/script.js` aborts).
4. Inspect screenshots visually via `read_file` before replying or pushing.

---

## 19. Final Polish & Quality Bar Reminder

Ask yourself before finishing any building:
> *"If a founder, hiring manager, or fellow engineer stepped inside this room for 5 seconds without reading a single word of my CV, would it instantly feel like a real, thoughtfully designed place built by someone with strong engineering AND creative taste?"*

If the answer is not an immediate **yes** — simplify the text, tighten the alignment, improve the lighting contrast, dress the tabletops, and inspect again.

---

## 20. Detailed Material & Architectural Finish Notes (Reference Appendix)

Use these exact visual specs when detailing walls, floors, trims, and shadows across every interior so each building carries its own unmistakable real-life identity while still feeling part of one cohesive portfolio city:

### 20.1 Floor Finishes & Seam Geometry
- **Work HQ F1 (Marble & Slate):** Alternating `16×16` matte architectural slate tiles (`#334155` / `#2c3a4f`) framed by fine `0.5px` sky-slate grout lines (`alpha 0.09`). Arrival runner uses honed pale marble (`#e2e8f0`, `alpha 0.14`) directing the eye straight toward the curved walnut reception counter.
- **Work HQ F2 (Carpet Tile & Micro-Tile):** Deep charcoal acoustic carpet squares under the cubicle bay and conference room (`#1e2533` / `#181f2c`), contrasted against herringbone walnut inside the manager cabin (`#6b3c1c`) and muted terracotta-slate pantry tiles (`#78350f`, `alpha 0.22`).
- **Contact Cafe (Honey Oak Planks):** Warm horizontal timber planks (`#dcc4a6` / `#d2b796`) with subtle `0.6px` seam lines (`#64748b`, `alpha 0.14`), anchored by woven emerald seating mats beneath left and right table groups and an espresso rubberized bar zone behind the central counter.
- **Education F1 (Campus Terrazzo):** Classic light limestone terrazzo (`#dcc6a8` / `#d1b997`) bisected by a crisp crimson-and-gold ceremonial woven runner (`#991b1b` fill, `#fbbf24` border) guiding visitors from the south doors cleanly past the three school/college milestones.
- **Library F2 (Hushed Timber & Wool):** Darker aged oak planks framing thick crimson-gold reading alcove rugs so the room reads noticeably quieter, warmer, and more intimate than Campus Hall below.
- **Hobbies Lounge (Smoked Oak & Turf):** Rich smoked espresso-oak planks (`#3b2a1e` / `#332419`) broken cleanly into 6 jewel-toned activity rugs — crimson vinyl corner, amber chai bar, lush emerald cricket turf with painted crease, glacier-blue mountain corner, electric-blue PlayStation lounge, and deep magenta screening area.
- **Arcade Hall (Neon Pattern Carpet):** Ultra-deep indigo-violet base (`#1a153a` / `#221a4d`) with crisp double neon trim lines (`#ec4899` outer, `#38bdf8` inner) and vertical retro grid stripes evoking classic 90s arcade carpet without reducing character readability.
- **Skills Lab F1 (Precision Slate & Circuit):** Cool slate-navy raised-floor tiles (`#1b2638` / `#223047`) inlaid with glowing cyan (`#38bdf8`), emerald (`#34d399`), and amber (`#fbbf24`) bus traces connecting all 4 domain terminals toward the central hub ring and elevator bay.
- **Projects Studio (Museum Charcoal):** Minimalist dark gallery slate (`#1e2533` / `#181f2c`) designed specifically to make spotlighted podiums and colorful project cards pop with effortless visual hierarchy.
- **About Me Loft (Sunlit Pine):** Light honey-pine planks (`#dcc09d` / `#d3b590`) softened by an ocean-blue centerpiece rug and warm amber hearth wash along the north wall.

### 20.2 Wall Elevation & Trim Standards
- **North Wall Height:** Always `2` tiles (`32px` world units) tall so doors, mullioned windows, clocks, whiteboards, chalkboards, menu boards, and conference TVs sit at believable architectural eye level.
- **Crown / Top Coping:** `8px` dark coping strip (`bp.wallTopHex`) capping the top edge of every room for crisp figure-ground contrast against the dark backdrop.
- **Baseboard Molding:** `2px` crisp light-toned trim line (`#f8fafc`, `alpha 0.26`) right above the `6px` dark contact-AO floor gradient.
- **Corner Pilasters:** `6px`-wide structural corner columns framing the left and right ends of the north wall so rooms feel solid and architecturally grounded.
- **Doorway Jambs:** Matching warm timber jambs (`#d9a066`, `2.5px` wide) flanking every south exit opening cleanly into the floor threshold mat.

### 20.3 Lighting Hierarchy (3-Layer Formula)
1. **Ambient Layer:** Subtle tinted viewport overlay (`#ffd699` at `0.045` in Day mode; `#0b1026` at `0.28` in Night mode) plus soft outer vignette (`0.34` Day / `0.58` Night).
2. **Practical Fixtures Layer:** Every visible lamp, string bulb, glowing TV, arcade marquee, window shaft, and backlit reception wall casts its own soft additive glow pool (`fx_glow`, `BlendModes.ADD`).
3. **Interactive Focal Layer:** Active desks, podiums, and elevator bays add a crisp floor accent ring matching their category color so visitors instantly distinguish **interactive stations** from passive decor — without adding noisy text labels!

### 20.4 Soundscape & Tactile Feedback Standards
- Every station interaction plays a gentle tactile chime (`retroAudio.interact()`).
- Drinking chai/espresso plays the warm pour cue (`retroAudio.chai()`) and applies a temporary speed boost with a subtle golden aura around the MC.
- Every elevator ride plays the calm lift transition chime (`retroAudio.warp()`) synchronized cleanly to the closing brushed-steel doors.
- All audio remains cleanly **muted by default** until the visitor toggles sound on in the top-right HUD.

### 20.5 Accessibility, Reduced Motion & Contrast Checklist
- Maintain strong text-to-backing contrast (`rgba(15,23,42,0.90)` behind light labels; `#0f172a` ink on bright `#10b981`/`#fbbf24`/`#38bdf8` action pills).
- Support keyboard (`WASD`/Arrows, `E`/Space interact, `BACKSPACE` exit), mouse click-to-walk, and mobile touch joystick + `TAP` button seamlessly across every interior room.
- Ensure every interactive station modal and the dedicated `SkillsFloorView` supports keyboard close/return (`Escape` / clean visible buttons) and full screen-reader labels (`aria-label`, `role="dialog"` where applicable).
- Respect low-end mobile GPUs by keeping particle counts low, capping DPR safely, releasing interior textures after exit, and avoiding heavy full-screen CSS backdrop blur stacks during gameplay loops.

---

## 21. 32-Bit + 3D CGI Material & Shader Recipe Reference

Use this exact material table when creating or refining procedural textures in `src/game/systems/textures.ts` and overlay passes in `src/game/scenes/InteriorScene.ts`. Every material combines a crisp 32-bit pixel/illustrated base with subtle 3D CGI specular, AO, and micro-variation cues.

| Material Surface | Base Gradient (Top → Bottom) | Micro-Texture / Grain | Contact AO & Edge Bevel | Specular / Emissive Cue |
|---|---|---|---|---|
| **Warm Walnut (Reception / Manager Desk)** | `#5c3d28` → `#3e2718` | Horizontal 1px grain lines at `alpha 0.14` (`#24150c`, `#7c5539`) | `1px` top highlight (`#9a6f4c`, `alpha 0.45`); `3px` bottom AO (`#000000`, `alpha 0.30`) | Diagonal soft sheen band (`#fff1d6`, `alpha 0.10`) across tabletop |
| **Calacatta Marble (Reception Counter / Lobby)** | `#f1f5f9` → `#e2e8f0` | Diagonal faint veins (`#cbd5e1` & `#94a3b8`, `alpha 0.22`) | `2px` chamfered edge (`#cbd5e1`); `4px` under-overhang shadow (`alpha 0.25`) | Crisp `1px` white bevel glint along leading front edge (`alpha 0.70`) |
| **Brushed Steel (Elevators / Espresso Machine)** | `#94a3b8` → `#64748b` → `#475569` | Fine horizontal brush streaks (`#e2e8f0`, `alpha 0.08`) | `2px` dark door seam (`#1e293b`); recessed frame shadow (`alpha 0.38`) | Vertical metallic highlight strip sliding across doors on open/close |
| **Polished Brass (Trim / Sconces / Logo Backlight)** | `#fbbf24` → `#d97706` → `#92400e` | Subtle satin noise (`#fef3c7`, `alpha 0.12`) | `1px` outer shadow (`#451a03`, `alpha 0.40`) | Additive warm halo (`#fde68a`, `alpha 0.16`, radius `18px–28px`) |
| **Architectural Glass (Conference / Cabin Partitions)** | `#bae6fd` (`alpha 0.22`) → `#38bdf8` (`alpha 0.10`) | None (clean clarity) | `2px` anodized aluminum mullions (`#334155`); thin bottom silicone bead | Two `35°` diagonal reflection slashes (`#ffffff`, `alpha 0.20` and `0.10`) |
| **Gallery Dark Slate (Projects Studio)** | `#1e293b` → `#0f172a` | Subtle honed stone speckle (`#334155`, `alpha 0.18`) | Deep `6px` wall-to-floor AO (`#020617`, `alpha 0.50`) | Overhead conical spotlight pool (`#f8fafc`, `alpha 0.10`) on podiums |
| **Cafe Checker / Terracotta Floor** | `#d6c3a5` / `#b89c78` (alternating tiles) | Tiny ceramic pore dots (`#8c7254`, `alpha 0.10`) | `1px` grout seams (`#6b553c`, `alpha 0.28`) | Warm amber window sunlight diagonals (`#fef08a`, `alpha 0.09`) |
| **Acoustic Felt Baffle (Cubicles / Lounge)** | `#475569` → `#334155` | Vertical rib grooves every `2px` (`#1e293b`, `alpha 0.22`) | Soft rounded top cap (`#64748b`, `alpha 0.45`) | Matte zero-specular finish to contrast nearby glossy monitors |
| **Neon / CRT Emissive (Arcade / Anime Zone)** | Solid vibrant core (`#38bdf8`, `#ec4899`, `#a855f7`, `#22c55e`) | Faint scanline modulation every `2px` (`alpha 0.12`) | Outer dark bezel (`#090d16`, `2px`) | Dual additive bloom layers (tight `8px` at `0.35`, wide `26px` at `0.12`) |
| **Live Plant Foliage (Ficus / Monstera / Herbs)** | `#4ade80` → `#16a34a` → `#14532d` | Layered leaf clusters with varied value steps | Drop shadow ellipse on floor (`#000000`, `alpha 0.24`) | Top-left sunlit leaf tips (`#bbf7d0`, `alpha 0.35`) |

---

## 22. Copy-Pasteable Phased Execution Sub-Prompts

Execute one building phase at a time so every interior receives focused visual QA (desktop + mobile) and stays clean, fast, and regression-free.

### Phase 1 — Contact Cafe Deep Realism Upgrade
```text
Upgrade the Contact Cafe interior ("concierge" theme) using docs/INTERIOR_DESIGN_MASTER_PROMPT.md:
- Keep the fixed 100%-width viewport and clear entrance mat at the south doorway.
- Upgrade the espresso bar with brushed-steel machine detail, grinder hopper, pastry display dome, chalk menu board, and ceramic cup stack.
- Ensure every table has distinct lived-in props (laptop + latte, sketchbook + cold brew, newspaper + espresso, couple sharing cake) — zero duplicate generic table props.
- Give each seated patron and the barista distinct skin tones, hair, outfits, accessories, and subtle idle micro-animations (steam puffs, gentle typing bob, cup sip, barista wipe/pour).
- Keep all walking lanes clear, zero plaques blocking windows, and run typecheck, test, build, plus desktop & mobile screenshot checks.
```

### Phase 2 — Work HQ Floor 2 Executive & Cubicle Realism Upgrade
```text
Upgrade Work HQ Floor 2 ("work" floor 2) using docs/INTERIOR_DESIGN_MASTER_PROMPT.md:
- Build out the Manager Cabin with glass partition walls, walnut executive desk (laptop, desk lamp, nameplate, coffee mug, folder stack), leather chair, credenza, and indoor ficus.
- Make all 4 employee cubicles visually distinct (dual-monitor backend dev, tablet/swatch designer, sticky-note PM, warm-lamp senior engineer with headphones + plant).
- Upgrade the Conference Room with frosted-glass walls, oval oak table, wall-mounted TV showing a clean slide chart, ceiling projector beam, and 4 unique seated/presenting NPCs.
- Upgrade the Pantry & Coffee Corner with espresso/water cooler, cabinet shelves, ceramic mugs, and a standing employee taking a coffee break.
- Verify the brushed-steel elevator aligns cleanly with Floor 1 and run full checks + live visual QA.
```

### Phase 3 — Education F1 & Library F2 Polish
```text
Refine Education Floor 1 (Campus Hall) and Floor 2 (Library) using docs/INTERIOR_DESIGN_MASTER_PROMPT.md:
- Keep Hind Zinc School (Class 10, Chittorgarh), Shiv Jyoti Senior Secondary School (Class 12, Kota), and LNMIIT Jaipur (B.Tech CCE, 2019-2023) clearly ordered with clean sightlines.
- On Floor 2 (Library), add warm green banker lamps on reading tables, subtle dust motes in north-window light shafts, richer varied book-spine colors, and 3 distinct studying NPCs positioned cleanly clear of tables.
- Verify smooth animated elevator transition between floors and zero text/shelf overlaps.
```

### Phase 4 — Hobbies Lounge & Arcade Hall Craft Pass
```text
Refine Hobbies Lounge and Arcade Hall using docs/INTERIOR_DESIGN_MASTER_PROMPT.md:
- Hobbies Lounge: enrich each of the 6 distinct corners (Music: Hip-Hop/Rock/Indie vinyls & headphones, Masala Chai steam bar, Cricket bat/pads/trophy shelf, Mountains topo map & backpack, PlayStation couch + glowing TV, Anime & Sci-Fi poster wall + beanbag).
- Arcade Hall: refine marquee glow pools, cabinet screen micro-animations, prize counter shelf, token machine, and clear floor lanes without cluttering labels.
- Preserve all 5 playable arcade games and heart-based life icons; verify desktop & mobile layout cleanly.
```

### Phase 5 — Skills F1, Projects Studio & About Loft Polish
```text
Refine Skills Floor 1, Projects Studio, and About Me Loft using docs/INTERIOR_DESIGN_MASTER_PROMPT.md:
- Skills F1: make the directional signpost to the upper-floor elevator unmistakable while keeping clean, open tech-hub aesthetics; keep Skills F2 as the dedicated full-floor SkillsFloorView component (not a modal).
- Projects Studio: deepen museum-slate lighting pools, podium rim highlights, gallery track fixtures, and distinct miniature display art per project.
- About Me Loft: polish warm honey-pine planks, hearth glow, framed personal sketches, cozy reading armchair, and clean elevator alignment to F2.
- Run npm run typecheck && npm test && npm run build and verify zero app console errors across desktop and mobile.
```

### Phase 6 — Global Performance, Accessibility & Copy Audit
```text
Run a final cross-building quality pass on all 7 interiors:
- Verify lazy interior texture loading/unloading leaves zero leaked textures or listeners after entering and exiting multiple buildings.
- Confirm every interior fits cleanly at 100% width with auto height between top and bottom HUDs on both desktop (1440x900) and mobile (390x844).
- Audit all visible interior labels and NPC dialogues against .agents/skills/human-copywriting/SKILL.md (short, warm, human, zero buzzword repetition, zero AI slop).
- Confirm keyboard navigation, click-to-walk, mobile joystick/TAP controls, and elevator input guards work flawlessly.
```

---

## 23. Final Pre-Ship Verification Checklist

- [ ] **No Generic Filler:** Every room prop serves an architectural, narrative, or functional purpose.
- [ ] **No Cloned NPCs:** Every named and background NPC uses distinct hair, skin tone, outfit hexes, accessory, and micro-action.
- [ ] **Clear Sightlines:** Entry mats, elevator doors, and south exits are never blocked by furniture, signage, or NPC hitboxes.
- [ ] **Text Readability:** Zero labels overlap windows, bookshelves, character heads, or HUD controls on either desktop or mobile.
- [ ] **Hometown & Bio Accuracy:** Hometown stays `Chittorgarh, Rajasthan, India`; `LNMIIT, Jaipur` is used strictly for college; positioning remains `Fullstack AI Engineer`.
- [ ] **SSR & Memory Safety:** `src/game/systems/textures.ts` keeps type-only Phaser imports; interior textures load on entry and dispose cleanly on exit.
- [ ] **Checks Green:** `npm run typecheck`, `npm test`, `npm run build`, and live visual QA pass with zero app console errors.

---

*End of Master Prompt — ready to execute phase by phase.*
