import type * as Phaser from "phaser";

/**
 * 32-bit HD Procedural Asset Engine
 * All textures are drawn at 2x supersampled resolution with smooth gradients,
 * rounded bevels, specular reflections, and soft ambient shadows — zero external
 * image downloads, tiny GPU footprint (< 6MB total), crisp on desktop & mobile.
 */
export const HD_SCALE = 2;
export const HD_DISPLAY_INV = 1 / HD_SCALE;

function makeCanvas(w: number, h: number, scale = HD_SCALE): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  return [c, ctx];
}

function makePixelCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function registerPixel(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  const tex = scene.textures.addCanvas(key, canvas);
  // FilterMode.NEAREST === 1 (numeric literal keeps this module SSR-safe without runtime Phaser import)
  tex?.setFilter(1);
}

function register(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  scene.textures.addCanvas(key, canvas);
}

function rrect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function strokeRRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
  lineWidth = 1
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

function shadowEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha = 0.28
) {
  const g = ctx.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx);
  g.addColorStop(0, `rgba(12, 16, 30, ${alpha})`);
  g.addColorStop(0.65, `rgba(12, 16, 30, ${alpha * 0.45})`);
  g.addColorStop(1, "rgba(12, 16, 30, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Deterministic subtle grain speckle for tactile handcrafted surfaces (no Math.random flicker!) */
function drawGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  count: number,
  lightAlpha = 0.08,
  darkAlpha = 0.08
) {
  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const sz = 0.55 + rand() * 0.85;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,248,235,${lightAlpha})` : `rgba(20,24,38,${darkAlpha})`;
    ctx.fillRect(x, y, sz, sz);
  }
}

/** Soft directional cast shadow angled toward bottom-right (golden-hour sunlight from top-left) */
function castShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  skewX = 6,
  alpha = 0.24
) {
  ctx.fillStyle = `rgba(15, 19, 34, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w + skewX, y + h);
  ctx.lineTo(x + skewX, y + h);
  ctx.closePath();
  ctx.fill();
}

function drawGlassWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  topCol = "#7dd3fc",
  botCol = "#0369a1",
  frameCol = "#1e293b"
) {
  // Recessed outer frame + crisp dark edge
  rrect(ctx, x - 0.9, y - 0.9, w + 1.8, h + 1.8, 1.5, frameCol);
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fillRect(x, y, w, 1.4);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, topCol);
  g.addColorStop(0.5, botCol);
  g.addColorStop(1, "#0b1222");
  rrect(ctx, x, y, w, h, 1, g);
  // Crisp diagonal sky reflection bands
  ctx.fillStyle = "rgba(255,250,240,0.38)";
  ctx.beginPath();
  ctx.moveTo(x + 1, y + 0.8);
  ctx.lineTo(x + w * 0.45, y + 0.8);
  ctx.lineTo(x + 1, y + h * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(x + w * 0.58, y + 0.8);
  ctx.lineTo(x + w * 0.72, y + 0.8);
  ctx.lineTo(x + w * 0.16, y + h - 0.8);
  ctx.lineTo(x + w * 0.04, y + h - 0.8);
  ctx.closePath();
  ctx.fill();
  // Mullion + warm sunlit sill
  if (w >= 14) {
    ctx.fillStyle = "rgba(15,23,42,0.5)";
    ctx.fillRect(x + w * 0.5 - 0.35, y, 0.7, h);
  }
  ctx.fillStyle = "rgba(255,245,220,0.55)";
  ctx.fillRect(x - 0.6, y + h, w + 1.2, 1.15);
  ctx.fillStyle = "rgba(15,23,42,0.22)";
  ctx.fillRect(x - 0.4, y + h + 1.15, w + 0.8, 0.9);
}

/** Generate lively, expressive HD avatar data URL for Top-Left HUD */
export function generateAvatarDataUrl(): string {
  const [c, ctx] = makeCanvas(32, 32, 2);
  // Warm golden-dusk gradient backdrop with subtle soft bokeh light circles
  const bg = ctx.createLinearGradient(0, 0, 32, 32);
  bg.addColorStop(0, "#1e3a5f");
  bg.addColorStop(0.55, "#162447");
  bg.addColorStop(1, "#2a1f3d");
  rrect(ctx, 0, 0, 32, 32, 6, bg);

  const rim = ctx.createRadialGradient(16, 14, 2, 16, 14, 17);
  rim.addColorStop(0, "rgba(251, 191, 36, 0.34)");
  rim.addColorStop(0.55, "rgba(56, 189, 248, 0.16)");
  rim.addColorStop(1, "rgba(15, 23, 42, 0)");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, 32, 32);
  // Soft bokeh city lights behind character
  ctx.fillStyle = "rgba(253, 224, 71, 0.2)";
  ctx.beginPath(); ctx.arc(5.5, 8, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
  ctx.beginPath(); ctx.arc(26.5, 6.5, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(244, 114, 182, 0.18)";
  ctx.beginPath(); ctx.arc(27, 18, 2.4, 0, Math.PI * 2); ctx.fill();

  // Signature Hero Jacket: Midnight-Obsidian with crisp Golden-Amber trim (distinct from every NPC!)
  const jacket = ctx.createLinearGradient(4, 20, 28, 32);
  jacket.addColorStop(0, "#1f2937");
  jacket.addColorStop(0.5, "#111827");
  jacket.addColorStop(1, "#030712");
  rrect(ctx, 3.5, 21.8, 25, 12.2, 8, jacket);
  // Crisp off-white crew tee
  ctx.fillStyle = "#faf8f5";
  ctx.beginPath();
  ctx.moveTo(11.6, 21.5);
  ctx.lineTo(20.4, 21.5);
  ctx.lineTo(18.6, 32);
  ctx.lineTo(13.4, 32);
  ctx.closePath();
  ctx.fill();
  // Signature golden-amber lapel trim & brass snap
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(11.2, 22);
  ctx.lineTo(13.2, 31.5);
  ctx.moveTo(20.8, 22);
  ctx.lineTo(18.8, 31.5);
  ctx.stroke();
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath(); ctx.arc(10.2, 27, 0.8, 0, Math.PI * 2); ctx.fill();
  // Minimal thin silver chain resting on tee collar
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(13.2, 22.2);
  ctx.quadraticCurveTo(16, 25.0, 18.8, 22.2);
  ctx.stroke();

  // Neck + warm collar shadow
  rrect(ctx, 13, 18, 6, 4.8, 2, "#c68655");
  ctx.fillStyle = "rgba(74, 36, 16, 0.25)";
  ctx.fillRect(13, 19.6, 6, 1.4);

  // Subtle ears framing face cleanly
  ctx.fillStyle = "#d99b6c";
  ctx.beginPath();
  ctx.arc(8.9, 14.3, 1.7, 0, Math.PI * 2);
  ctx.arc(23.1, 14.3, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted head with warm healthy skin tone & soft rim highlight
  const skin = ctx.createLinearGradient(9, 8, 23, 21);
  skin.addColorStop(0, "#f5c8a0");
  skin.addColorStop(0.7, "#e2a472");
  skin.addColorStop(1, "#c8824e");
  rrect(ctx, 9, 8.2, 14, 12.2, 5.2, skin);

  // Subtle warm cheek life & light clean stubble
  ctx.fillStyle = "rgba(244, 114, 94, 0.16)";
  ctx.beginPath();
  ctx.ellipse(11.6, 15.8, 1.7, 1.0, 0, 0, Math.PI * 2);
  ctx.ellipse(20.4, 15.8, 1.7, 1.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(28, 25, 38, 0.16)";
  ctx.beginPath();
  ctx.roundRect(9.8, 16.5, 12.4, 3.8, [1, 1, 4.2, 4.2]);
  ctx.fill();

  // Modern textured fade + asymmetric swept-up quiff
  ctx.fillStyle = "#27272a";
  ctx.beginPath();
  ctx.roundRect(8.4, 9.2, 1.5, 3.4, 0.7);
  ctx.roundRect(22.1, 9.2, 1.5, 3.4, 0.7);
  ctx.fill();
  const hairGrad = ctx.createLinearGradient(8, 3, 24, 11);
  hairGrad.addColorStop(0, "#27272a");
  hairGrad.addColorStop(0.55, "#14141d");
  hairGrad.addColorStop(1, "#09090b");
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(8.5, 10.6);
  ctx.quadraticCurveTo(7.4, 6.2, 10.4, 4.2);
  ctx.lineTo(12.2, 2.7);
  ctx.quadraticCurveTo(15.2, 1.6, 17.5, 3.1);
  ctx.lineTo(19.6, 2.4);
  ctx.quadraticCurveTo(23.2, 3.6, 23.6, 7.2);
  ctx.quadraticCurveTo(23.9, 9.4, 22.8, 10.8);
  ctx.lineTo(22.1, 9.0);
  ctx.quadraticCurveTo(18.6, 7.0, 14.2, 8.2);
  ctx.quadraticCurveTo(11.4, 8.8, 9.6, 10.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#52525b";
  ctx.lineWidth = 1.05;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(11.2, 5.8);
  ctx.quadraticCurveTo(14.5, 3.6, 18.2, 4.2);
  ctx.moveTo(15.5, 6.2);
  ctx.quadraticCurveTo(18.6, 4.8, 21.3, 6.0);
  ctx.stroke();

  // Expressive angled eyebrows (adds warmth, focus & confidence!)
  ctx.strokeStyle = "#1c1917";
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(11.0, 11.7);
  ctx.quadraticCurveTo(12.6, 11.0, 14.2, 11.5);
  ctx.moveTo(17.8, 11.5);
  ctx.quadraticCurveTo(19.4, 11.0, 21.0, 11.7);
  ctx.stroke();

  // Lively warm eyes with bright catchlights (zero sunglasses!)
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.ellipse(12.6, 13.6, 1.55, 1.25, 0, 0, Math.PI * 2);
  ctx.ellipse(19.4, 13.6, 1.55, 1.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1e1b18";
  ctx.beginPath();
  ctx.arc(12.75, 13.65, 1.05, 0, Math.PI * 2);
  ctx.arc(19.25, 13.65, 1.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(13.15, 13.15, 0.42, 0, Math.PI * 2);
  ctx.arc(19.65, 13.15, 0.42, 0, Math.PI * 2);
  ctx.fill();

  // Subtle sculpted nose hint
  ctx.strokeStyle = "rgba(138, 76, 38, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(16.1, 14.2);
  ctx.quadraticCurveTo(16.4, 15.6, 15.7, 15.9);
  ctx.stroke();

  // Genuine warm confident smile
  ctx.strokeStyle = "#6c3424";
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(13.8, 17.5);
  ctx.quadraticCurveTo(16.1, 19.0, 18.4, 17.3);
  ctx.stroke();

  return c.toDataURL();
}

export const NPC_SPRITE_BY_ID: Record<string, string> = {
  // Outdoor interactive NPCs — natural mix of humans + 1 friendly guide bot
  "work-guide": "npc_human_0",
  "skills-guide": "npc_human_1",
  "projects-guide": "npc_human_2",
  "arcade-host": "npc_bot_classic",
  "campus-guide": "npc_human_3",
  "hobbies-host": "npc_human_4",
  "chai-master": "npc_human_1",
  "hub-guide": "npc_human_0",

  // Indoor NPCs — every person inside every room has a unique silhouette & palette
  "about-host": "npc_human_4",
  "work-receptionist": "npc_receptionist",
  "work-visitor": "npc_human_1",
  "work-lead": "npc_exec",
  "work-dev-1": "npc_dev",
  "work-dev-2": "npc_designer",
  "work-ai-1": "npc_human_0",
  "work-qa-1": "npc_human_3",
  "work-conf-1": "npc_human_2",
  "work-conf-2": "npc_receptionist",
  "work-conf-3": "npc_human_1",
  "work-coffee": "npc_human_4",
  "work-eng-lead": "npc_exec",
  "work-qa-agent": "npc_bot_classic",
  "skills-architect": "npc_human_1",
  "proj-curator": "npc_human_2",
  "arcade-insider": "npc_bot_arcade",
  "edu-guide": "npc_human_3",
  "lib-reader-1": "npc_human_0",
  "lib-reader-2": "npc_human_4",
  "lib-reader-3": "npc_designer",
  "lib-librarian": "npc_receptionist",
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [
    `lib-student-${i + 1}`,
    ["npc_human_0", "npc_human_3", "npc_human_4", "npc_designer", "npc_dev", "npc_human_2"][i % 6],
  ])),
  "chai-host-inside": "npc_human_4",
  "contact-concierge": "npc_barista",
  "contact-barista": "npc_barista",
  "cafe-waiter": "npc_server",
  "cafe-worker-1": "npc_dev",
  "cafe-worker-2": "npc_designer",
  "cafe-guest-1": "npc_human_3",
  "cafe-guest-2": "npc_human_2",
  "cafe-reader": "npc_human_1",
};

export function getNpcSpriteBase(npcId: string): string {
  return NPC_SPRITE_BY_ID[npcId] ?? "npc_human_1";
}

const INTERIOR_TEXTURE_KEYS = [
  "int_desk",
  "int_screen",
  "int_trophy",
  "int_bar",
  "int_shelf",
  "int_sofa",
  "int_plant",
  "int_server",
  "int_whiteboard",
  "int_plaque",
  "int_stairs_up",
  "int_stairs_down",
  "int_table",
  "int_meeting_table",
  "int_lamp_floor",
  "int_cabinet",
  "int_clock",
  "int_arcade_cab",
  "int_elevator",
  "int_reception",
  "int_logo_sephora",
  "int_logo_dashclicks",
  "int_logo_resourceplan",
  "int_logo_zeltalabs",
  "int_logo_demons",
  "int_cubicle",
  "int_cubicle_dev",
  "int_cubicle_design",
  "int_cubicle_ai",
  "int_cubicle_qa",
  "int_round_table",
  "int_conf_tv",
  "int_water_cooler",
  "int_printer",
  "int_cafe_laptop",
  "int_cafe_sketch",
  "int_cafe_pair",
  "int_cafe_reader",
  "int_menu_board",
  "int_condiment_stand",
  "int_coffee_machine",
  "int_ps_station",
  "int_cricket_corner",
  "int_vinyl_turntable",
  "int_mountain_poster",
  "int_cinema_screen",
  "int_cafe_counter",
  "int_school_board",
  "int_book_table",
  "int_library_shelf",
  "int_library_low_shelf",
  ...["npc_human_0", "npc_human_1", "npc_human_2", "npc_human_3", "npc_human_4", "npc_dev", "npc_designer"]
    .flatMap(base => ["down", "up", "left", "right"].map(dir => `${base}_seated_${dir}`)),
  // Lazy-loaded indoor NPC sprite sets (4 directions x 2 frames)
  ...[
    "npc_barista",
    "npc_receptionist",
    "npc_exec",
    "npc_dev",
    "npc_designer",
    "npc_server",
  ].flatMap((base) => [
    `${base}_0`,
    `${base}_1`,
    ...(["down", "up", "left", "right"] as const).flatMap((d) => [
      `${base}_${d}_0`,
      `${base}_${d}_1`,
    ]),
  ]),
];

/** Generate lightweight outdoor world textures once (shared across the city). */
export function generateWorldTextures(scene: Phaser.Scene) {
  if (
    scene.textures.exists("city_fountain_0") &&
    scene.textures.exists("tile_water_0") &&
    scene.textures.exists("player_down_0") &&
    scene.textures.exists("bldg_sephora")
  ) {
    return;
  }
  generateTerrainTiles(scene);
  generateFountainFrames(scene);
  generateBuildingTextures(scene);
  generatePropTextures(scene);
  generatePlayerSprites(scene);
  generateEntityTextures(scene);
}

/** Lazily generate interior furniture textures ONLY when entering a building. */
export function ensureInteriorTextures(scene: Phaser.Scene) {
  if (
    scene.textures.exists("int_desk") &&
    scene.textures.exists("int_conf_tv") &&
    scene.textures.exists("npc_barista_0") &&
    scene.textures.exists("npc_dev_seated_up")
  ) {
    return;
  }

  // Executive Desk
  {
    const [c, ctx] = makeCanvas(28, 22);
    shadowEllipse(ctx, 14, 19, 13, 3.2, 0.25);
    const wood = ctx.createLinearGradient(2, 6, 2, 16);
    wood.addColorStop(0, "#b46d3a");
    wood.addColorStop(1, "#7c421d");
    rrect(ctx, 2, 6, 24, 10, 2, wood);
    rrect(ctx, 3, 15, 3, 5, 1, "#451a03");
    rrect(ctx, 22, 15, 3, 5, 1, "#451a03");
    // Monitor + keyboard + coffee mug
    rrect(ctx, 8, 2, 11, 7, 1.5, "#1e293b");
    rrect(ctx, 9, 3, 9, 5, 1, "#38bdf8");
    rrect(ctx, 12, 9, 3, 2, 0.5, "#475569");
    rrect(ctx, 8, 12, 8, 2, 0.5, "#e2e8f0");
    rrect(ctx, 20, 9.5, 3, 3.5, 1, "#f8fafc");
    register(scene, "int_desk", c);
  }

  // Tech Display Screen / Arcade Cabinet
  {
    const [c, ctx] = makeCanvas(22, 26);
    shadowEllipse(ctx, 11, 23, 9, 2.8, 0.28);
    const cab = ctx.createLinearGradient(2, 2, 20, 22);
    cab.addColorStop(0, "#334155");
    cab.addColorStop(1, "#0f172a");
    rrect(ctx, 2, 2, 18, 21, 3, cab);
    const scr = ctx.createLinearGradient(4, 5, 18, 15);
    scr.addColorStop(0, "#7dd3fc");
    scr.addColorStop(1, "#0284c7");
    rrect(ctx, 4, 5, 14, 10, 1.5, scr);
    // Glowing data bars
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(6, 10, 2.2, 3.5);
    ctx.fillRect(9.5, 8, 2.2, 5.5);
    ctx.fillRect(13, 6.5, 2.2, 7);
    rrect(ctx, 5, 17, 12, 3, 1, "#475569");
    register(scene, "int_screen", c);
  }

  // Trophy Pedestal
  {
    const [c, ctx] = makeCanvas(20, 26);
    shadowEllipse(ctx, 10, 23, 8, 2.5, 0.25);
    rrect(ctx, 4, 13, 12, 10, 1.5, "#334155");
    rrect(ctx, 5, 13.5, 10, 2, 1, "#64748b");
    const gold = ctx.createLinearGradient(6, 3, 14, 12);
    gold.addColorStop(0, "#fef08a");
    gold.addColorStop(1, "#d97706");
    rrect(ctx, 6, 3, 8, 7, 2.5, gold);
    rrect(ctx, 9, 10, 2, 3, 0.5, "#b45309");
    rrect(ctx, 7, 12, 6, 2, 0.8, "#f59e0b");
    register(scene, "int_trophy", c);
  }

  // Cafe / Espresso Counter
  {
    const [c, ctx] = makeCanvas(28, 22);
    shadowEllipse(ctx, 14, 19, 13, 3, 0.24);
    rrect(ctx, 1, 7, 26, 12, 2, "#78350f");
    rrect(ctx, 1, 6, 26, 3.5, 1.5, "#f5e6cf");
    rrect(ctx, 4, 11, 20, 6, 1, "#92400e");
    // Espresso machine + steaming cups
    rrect(ctx, 4, 1.5, 7, 5.5, 1.2, "#475569");
    rrect(ctx, 5.5, 3, 4, 2, 0.5, "#38bdf8");
    rrect(ctx, 15, 3.2, 3.5, 3.5, 1, "#ffffff");
    rrect(ctx, 20, 3.2, 3.5, 3.5, 1, "#fde68a");
    register(scene, "int_bar", c);
  }

  // Bookshelf
  {
    const [c, ctx] = makeCanvas(24, 26);
    shadowEllipse(ctx, 12, 23, 11, 2.5, 0.22);
    rrect(ctx, 2, 2, 20, 21, 1.8, "#5c2d0c");
    rrect(ctx, 3.5, 4, 17, 17.5, 1, "#2a1205");
    const bookColors = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#a855f7", "#ec4899"];
    for (let row = 0; row < 3; row++) {
      const sy = 5 + row * 6;
      for (let bx = 4.5; bx < 18.5; bx += 3.2) {
        rrect(ctx, bx, sy, 2.4, 4.5, 0.5, bookColors[(row * 3 + Math.round(bx)) % bookColors.length]);
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(3, sy + 4.5, 18, 1.4);
    }
    register(scene, "int_shelf", c);
  }

  // Lounge Sofa
  {
    const [c, ctx] = makeCanvas(26, 20);
    shadowEllipse(ctx, 13, 17, 12, 2.8, 0.24);
    rrect(ctx, 2, 4, 22, 12, 3.5, "#0369a1");
    rrect(ctx, 4, 6, 18, 7, 2, "#38bdf8");
    rrect(ctx, 1, 7, 3.5, 9, 1.5, "#0c4a6e");
    rrect(ctx, 21.5, 7, 3.5, 9, 1.5, "#0c4a6e");
    rrect(ctx, 5, 13, 16, 3.5, 1.5, "#0284c7");
    register(scene, "int_sofa", c);
  }

  // Indoor Potted Plant
  {
    const [c, ctx] = makeCanvas(18, 22);
    shadowEllipse(ctx, 9, 19, 6.5, 2.2, 0.22);
    rrect(ctx, 5, 13, 8, 7, 1.5, "#c2410c");
    rrect(ctx, 4.5, 12.2, 9, 2, 0.8, "#ea580c");
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.arc(9, 8.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(7.5, 7, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.arc(10.5, 6.2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "int_plant", c);
  }

  // Server Rack
  {
    const [c, ctx] = makeCanvas(18, 26);
    shadowEllipse(ctx, 9, 23, 7, 2.5, 0.26);
    rrect(ctx, 2, 2, 14, 21, 2, "#0f172a");
    strokeRRect(ctx, 2.5, 2.5, 13, 20, 2, "#334155", 1);
    for (let y = 5; y <= 17; y += 5) {
      rrect(ctx, 4, y, 10, 3.5, 0.8, "#1e293b");
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(6, y + 1.75, 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(8.5, y + 1.75, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    register(scene, "int_server", c);
  }

  // Architecture Whiteboard
  {
    const [c, ctx] = makeCanvas(38, 22);
    rrect(ctx, 1, 1, 36, 20, 2, "#94a3b8");
    rrect(ctx, 3, 3, 32, 16, 1, "#f8fafc");
    rrect(ctx, 5, 5.5, 7, 5, 1, "#38bdf8");
    rrect(ctx, 15.5, 5.5, 7, 5, 1, "#a78bfa");
    rrect(ctx, 26, 5.5, 7, 5, 1, "#34d399");
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(12, 8);
    ctx.lineTo(15.5, 8);
    ctx.moveTo(22.5, 8);
    ctx.lineTo(26, 8);
    ctx.stroke();
    rrect(ctx, 6, 13, 24, 1.4, 0.7, "#cbd5e1");
    rrect(ctx, 6, 15.6, 16, 1.4, 0.7, "#cbd5e1");
    register(scene, "int_whiteboard", c);
  }

  // Framed Plaque / Art
  {
    const [c, ctx] = makeCanvas(28, 18);
    rrect(ctx, 1, 1, 26, 16, 2, "#b45309");
    rrect(ctx, 3, 3, 22, 12, 1, "#0f172a");
    const art = ctx.createLinearGradient(4, 4, 24, 14);
    art.addColorStop(0, "#38bdf8");
    art.addColorStop(1, "#a855f7");
    rrect(ctx, 5, 5, 18, 8, 1, art);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.arc(10, 8, 2, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "int_plaque", c);
  }

  // Multi-Storey Staircases (UP & DOWN)
  (["up", "down"] as const).forEach((dir) => {
    const [c, ctx] = makeCanvas(28, 26);
    shadowEllipse(ctx, 14, 24, 12, 2.5, 0.22);
    rrect(ctx, 2, 2, 24, 22, 2.5, "#1e293b");
    for (let i = 0; i < 6; i++) {
      const shade = dir === "up" ? 195 + i * 10 : 235 - i * 12;
      ctx.fillStyle = `rgb(${shade - 40}, ${shade - 32}, ${shade - 20})`;
      ctx.fillRect(4, 4 + i * 3.1, 20, 2.6);
    }
    // Side handrails
    rrect(ctx, 2.5, 2, 2.2, 22, 1, "#f59e0b");
    rrect(ctx, 23.3, 2, 2.2, 22, 1, "#f59e0b");
    // Glowing directional arrow badge
    ctx.fillStyle = dir === "up" ? "#34d399" : "#38bdf8";
    ctx.beginPath();
    if (dir === "up") {
      ctx.moveTo(14, 6);
      ctx.lineTo(19, 13);
      ctx.lineTo(9, 13);
    } else {
      ctx.moveTo(14, 20);
      ctx.lineTo(19, 13);
      ctx.lineTo(9, 13);
    }
    ctx.closePath();
    ctx.fill();
    register(scene, `int_stairs_${dir}`, c);
  });

  // Cozy Coffee / Cafe Table with chairs, cup & notebook
  {
    const [c, ctx] = makeCanvas(28, 22);
    shadowEllipse(ctx, 14, 19, 12.5, 3, 0.26);
    // Side chairs
    rrect(ctx, 2, 9, 4.5, 6.5, 1.2, "#475569");
    strokeRRect(ctx, 2, 9, 4.5, 6.5, 1.2, "#0f172a", 0.65);
    rrect(ctx, 21.5, 9, 4.5, 6.5, 1.2, "#475569");
    strokeRRect(ctx, 21.5, 9, 4.5, 6.5, 1.2, "#0f172a", 0.65);
    // Oak table top & legs
    rrect(ctx, 7.5, 13, 1.8, 6, 0.5, "#451a03");
    rrect(ctx, 18.7, 13, 1.8, 6, 0.5, "#451a03");
    const wood = ctx.createLinearGradient(6, 5, 22, 13);
    wood.addColorStop(0, "#d49b6a");
    wood.addColorStop(1, "#9a5425");
    rrect(ctx, 5.5, 5.5, 17, 9, 2.2, wood);
    strokeRRect(ctx, 5.5, 5.5, 17, 9, 2.2, "#3b1c0a", 0.8);
    // Mug & small open notebook
    rrect(ctx, 8.2, 7.6, 4.5, 3.6, 0.5, "#f8fafc");
    ctx.fillStyle = "#e2e8f0"; ctx.fillRect(10.4, 7.6, 0.5, 3.6);
    rrect(ctx, 15.8, 8.2, 3, 3, 1, "#fef08a");
    register(scene, "int_table", c);
  }

  // Wide Conference / Library Study Table with chairs & laptops
  {
    const [c, ctx] = makeCanvas(44, 24);
    shadowEllipse(ctx, 22, 20.5, 20, 3.5, 0.28);
    // Back chairs
    [7, 19.5, 32].forEach((cx) => {
      rrect(ctx, cx, 2, 5, 5, 1.2, "#334155");
      strokeRRect(ctx, cx, 2, 5, 5, 1.2, "#0f172a", 0.6);
    });
    // Table legs
    rrect(ctx, 6, 14, 2.4, 6.5, 0.6, "#3b1c0a");
    rrect(ctx, 35.6, 14, 2.4, 6.5, 0.6, "#3b1c0a");
    // Wood top
    const top = ctx.createLinearGradient(2, 5, 42, 16);
    top.addColorStop(0, "#c88a55");
    top.addColorStop(1, "#85451b");
    rrect(ctx, 2.5, 5.8, 39, 10, 2.2, top);
    strokeRRect(ctx, 2.5, 5.8, 39, 10, 2.2, "#3b1c0a", 0.85);
    // Laptops & notepad
    rrect(ctx, 7.5, 8.2, 6.2, 4.2, 0.6, "#1e293b");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(8.2, 8.8, 4.8, 2.6);
    rrect(ctx, 19, 8.6, 5.5, 3.8, 0.5, "#f8fafc");
    rrect(ctx, 30, 8.2, 6.2, 4.2, 0.6, "#1e293b");
    ctx.fillStyle = "#a78bfa"; ctx.fillRect(30.7, 8.8, 4.8, 2.6);
    register(scene, "int_meeting_table", c);
  }

  // Tall Standing Floor Lamp with warm shade
  {
    const [c, ctx] = makeCanvas(16, 28);
    shadowEllipse(ctx, 8, 25, 4.8, 1.6, 0.24);
    rrect(ctx, 4.5, 22.8, 7, 2.4, 1, "#334155");
    rrect(ctx, 7.1, 8, 1.8, 15.5, 0.6, "#475569");
    const shade = ctx.createLinearGradient(2, 2, 14, 10);
    shade.addColorStop(0, "#fef9c3");
    shade.addColorStop(1, "#f59e0b");
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(4.4, 2);
    ctx.lineTo(11.6, 2);
    ctx.lineTo(13.5, 9.5);
    ctx.lineTo(2.5, 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 0.7;
    ctx.stroke();
    register(scene, "int_lamp_floor", c);
  }

  // Low Sideboard Credenza / Storage Cabinet
  {
    const [c, ctx] = makeCanvas(28, 20);
    shadowEllipse(ctx, 14, 18, 12.5, 2.4, 0.24);
    rrect(ctx, 2, 6, 24, 11, 1.6, "#6b3714");
    strokeRRect(ctx, 2, 6, 24, 11, 1.6, "#2b1204", 0.8);
    rrect(ctx, 3.5, 7.8, 9.6, 7.2, 0.8, "#9a5425");
    rrect(ctx, 14.9, 7.8, 9.6, 7.2, 0.8, "#9a5425");
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(11.2, 10.6, 1.2, 1.6);
    ctx.fillRect(15.6, 10.6, 1.2, 1.6);
    // Tiny potted succulent & books on top
    rrect(ctx, 5, 2.6, 4.5, 3.6, 0.5, "#38bdf8");
    rrect(ctx, 18, 3.2, 4, 3, 0.8, "#c2410c");
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.arc(20, 2.2, 2.4, 0, Math.PI * 2); ctx.fill();
    register(scene, "int_cabinet", c);
  }

  // Minimalist Wall Clock
  {
    const [c, ctx] = makeCanvas(14, 14);
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.arc(7, 7, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath(); ctx.arc(7, 7, 4.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(7, 7); ctx.lineTo(7, 3.8);
    ctx.moveTo(7, 7); ctx.lineTo(9.8, 7.8);
    ctx.stroke();
    register(scene, "int_clock", c);
  }

  // Upright Retro Neon Arcade Cabinet
  {
    const [c, ctx] = makeCanvas(20, 28);
    shadowEllipse(ctx, 10, 25, 8.2, 2.5, 0.3);
    const cab = ctx.createLinearGradient(2, 2, 18, 24);
    cab.addColorStop(0, "#312e81");
    cab.addColorStop(1, "#0f0720");
    rrect(ctx, 2.2, 1.8, 15.6, 23, 2.2, cab);
    strokeRRect(ctx, 2.2, 1.8, 15.6, 23, 2.2, "#ec4899", 0.9);
    // Glowing top marquee
    rrect(ctx, 3.8, 3.1, 12.4, 3.4, 0.8, "#f472b6");
    ctx.fillStyle = "#fef08a"; ctx.fillRect(5.2, 4.2, 9.6, 1.2);
    // Bright CRT screen
    rrect(ctx, 4, 7.6, 12, 8.5, 1, "#020617");
    const crt = ctx.createLinearGradient(4, 8, 16, 16);
    crt.addColorStop(0, "#38bdf8");
    crt.addColorStop(1, "#34d399");
    rrect(ctx, 4.8, 8.4, 10.4, 6.9, 0.8, crt);
    // Control deck with joystick & buttons
    rrect(ctx, 3.2, 16.5, 13.6, 3.2, 0.8, "#1e1b4b");
    ctx.fillStyle = "#ef4444";
    ctx.beginPath(); ctx.arc(6.5, 17.8, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath(); ctx.arc(11.6, 18.0, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath(); ctx.arc(13.6, 17.6, 0.8, 0, Math.PI * 2); ctx.fill();
    // Coin slot
    rrect(ctx, 8.2, 21.2, 3.6, 2.4, 0.5, "#090d16");
    ctx.fillStyle = "#fb923c"; ctx.fillRect(9.5, 21.8, 1, 1.2);
    register(scene, "int_arcade_cab", c);
  }

  // Brushed Steel Double-Door Elevator (with lit floor indicator & brass call panel)
  {
    const [c, ctx] = makeCanvas(28, 32);
    shadowEllipse(ctx, 14, 29.5, 13, 2.2, 0.28);
    // Recessed dark frame surround
    rrect(ctx, 1.5, 1.5, 25, 28, 2, "#1e293b");
    strokeRRect(ctx, 1.5, 1.5, 25, 28, 2, "#94a3b8", 0.9);
    // Top digital floor indicator display
    rrect(ctx, 7.5, 3, 13, 4.2, 0.9, "#020617");
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(11.5, 4.1);
    ctx.lineTo(13.6, 6.2);
    ctx.lineTo(9.4, 6.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(16.6, 6.2);
    ctx.lineTo(18.7, 4.1);
    ctx.lineTo(14.5, 4.1);
    ctx.closePath();
    ctx.fill();
    // Brushed steel sliding doors
    const steel = ctx.createLinearGradient(4, 8, 24, 28);
    steel.addColorStop(0, "#cbd5e1");
    steel.addColorStop(0.45, "#94a3b8");
    steel.addColorStop(1, "#475569");
    rrect(ctx, 3.8, 8.2, 9.8, 20.5, 0.8, steel);
    rrect(ctx, 14.4, 8.2, 9.8, 20.5, 0.8, steel);
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.fillRect(4.8, 9, 2.2, 18.8);
    ctx.fillRect(15.4, 9, 2.2, 18.8);
    // Center seam
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(13.6, 8.2, 0.8, 20.5);
    // Brass call button panel on right trim
    rrect(ctx, 24.4, 15.8, 2.1, 4.6, 0.5, "#0f172a");
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(25.45, 17.3, 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(25.45, 19.1, 0.65, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "int_elevator", c);
  }

  // Executive Walnut & Marble Reception Desk (fluted walnut, brass trim, screen, iPad, floral vase)
  {
    const [c, ctx] = makeCanvas(46, 24);
    shadowEllipse(ctx, 23, 21.2, 21.5, 3.2, 0.3);
    // Curved fluted walnut front panel
    const wood = ctx.createLinearGradient(0, 7, 0, 20);
    wood.addColorStop(0, "#7c4a21");
    wood.addColorStop(1, "#3b1c0a");
    rrect(ctx, 2, 7.5, 42, 12.5, 3, wood);
    ctx.fillStyle = "rgba(255,235,205,0.08)";
    for (let x = 5; x <= 40; x += 3) ctx.fillRect(x, 9, 1.1, 9.6);
    strokeRRect(ctx, 2, 7.5, 42, 12.5, 3, "#1f0c02", 0.9);
    // Champagne brass horizontal inlay strip + recessed toe-kick shadow
    rrect(ctx, 4.5, 14.5, 37, 1.2, 0.5, "#fbbf24");
    ctx.fillStyle = "rgba(255,252,240,0.45)";
    ctx.fillRect(4.5, 14.5, 37, 0.4);
    rrect(ctx, 4, 18.8, 38, 1.2, 0.4, "#0f172a");
    // Crisp white Carrara marble counter top with subtle diagonal veining
    const marble = ctx.createLinearGradient(2, 4, 44, 10);
    marble.addColorStop(0, "#ffffff");
    marble.addColorStop(0.55, "#f1f5f9");
    marble.addColorStop(1, "#cbd5e1");
    rrect(ctx, 1.5, 4.8, 43, 4.8, 2, marble);
    ctx.strokeStyle = "rgba(148,163,184,0.35)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(8, 5.2); ctx.lineTo(14, 9.1);
    ctx.moveTo(27, 5.2); ctx.lineTo(35, 9.1);
    ctx.stroke();
    strokeRRect(ctx, 1.5, 4.8, 43, 4.8, 2, "#475569", 0.75);
    // Dual-sided screen, visitor sign-in iPad, brass bell & ceramic bud vase
    rrect(ctx, 17, 1.2, 9.5, 6.2, 0.9, "#0f172a");
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(18, 2, 7.5, 4.4);
    rrect(ctx, 29, 4.6, 5.2, 3.6, 0.6, "#1e293b");
    ctx.fillStyle = "#e0f2fe"; ctx.fillRect(29.7, 5.2, 3.8, 2.3);
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath(); ctx.arc(36.8, 6.8, 1.1, Math.PI, 0); ctx.fill();
    rrect(ctx, 7, 3.2, 3.4, 3.8, 1, "#e2e8f0");
    ctx.fillStyle = "#16a34a";
    ctx.beginPath(); ctx.arc(8.7, 2.3, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath(); ctx.arc(7.8, 1.8, 1.0, 0, Math.PI * 2); ctx.fill();
    register(scene, "int_reception", c);
  }

  // Crisp Procedural Company Logo Badges (22x22 HD vector marks — zero external CDN!)
  const makeLogo = (key: string, draw: (ctx: CanvasRenderingContext2D) => void) => {
    const [c, ctx] = makeCanvas(22, 22);
    ctx.save();
    ctx.beginPath();
    ctx.arc(11, 11, 10.2, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 22, 22);
    draw(ctx);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(11, 11, 10.2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(248,250,252,0.65)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    register(scene, key, c);
  };

  makeLogo("int_logo_sephora", (ctx) => {
    rrect(ctx, 1.5, 1.5, 19, 19, 4.5, "#09090b");
    // Sephora's white flame on a black background
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(11.6, 4.2);
    ctx.bezierCurveTo(6.8, 7.6, 15.2, 12.6, 10.4, 17.8);
    ctx.bezierCurveTo(14.8, 13.8, 7.8, 9.4, 11.6, 4.2);
    ctx.fill();
  });

  makeLogo("int_logo_dashclicks", (ctx) => {
    // Official DashClicks pink-to-purple mark with white D-arc & 3 dash nodes
    const g = ctx.createLinearGradient(0, 0, 22, 22);
    g.addColorStop(0, "#ec63cc");
    g.addColorStop(1, "#8b24f6");
    rrect(ctx, 1, 1, 20, 20, 4.8, g);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.65;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(11.3, 11, 6.7, -Math.PI * 0.72, Math.PI * 0.72);
    ctx.stroke();
    // 3 staggered horizontal signal dashes with node circles
    const rows: [number, number, number][] = [
      [7.8, 4.0, 9.4],
      [11.0, 3.4, 13.0],
      [14.2, 4.4, 9.4],
    ];
    ctx.fillStyle = "#ffffff";
    rows.forEach(([ry, x0, x1]) => {
      ctx.fillRect(x0, ry - 0.7, x1 - x0, 1.4);
      ctx.beginPath();
      ctx.arc(x1, ry, 1.45, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  makeLogo("int_logo_resourceplan", (ctx) => {
    // Official ResourcePlan white badge with black lowercase "r" nested in royal-blue "P" ribbon
    rrect(ctx, 1, 1, 20, 20, 4.8, "#ffffff");
    // Electric-blue outer "P" curve
    ctx.strokeStyle = "#0a73e8";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(6.8, 5.2);
    ctx.lineTo(12.2, 5.2);
    ctx.bezierCurveTo(17.8, 5.2, 17.8, 12.6, 12.2, 12.6);
    ctx.lineTo(10.5, 12.6);
    ctx.lineTo(10.5, 17.0);
    ctx.stroke();
    // Sharp black inner lowercase "r"
    ctx.strokeStyle = "#0a0a0a";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(6.8, 16.9);
    ctx.lineTo(6.8, 9.6);
    ctx.moveTo(6.8, 12.2);
    ctx.quadraticCurveTo(7.4, 8.9, 11.4, 8.9);
    ctx.stroke();
  });

  makeLogo("int_logo_zeltalabs", (ctx) => {
    // Official ZeltaLabs rounded hexagon mark with mosaic pixel "LT" emblem
    const g = ctx.createLinearGradient(0, 22, 22, 0);
    g.addColorStop(0, "#022c99");
    g.addColorStop(0.55, "#1e1b4b");
    g.addColorStop(1, "#7f0c18");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(11, 1.1);
    ctx.lineTo(19.9, 6.1);
    ctx.lineTo(19.9, 15.9);
    ctx.lineTo(11, 20.9);
    ctx.lineTo(2.1, 15.9);
    ctx.lineTo(2.1, 6.1);
    ctx.closePath();
    ctx.fill();
    const s = 2.05;
    const ox = 4.9;
    const oy = 7.9;
    // Mosaic "L" (flipped 7-block + base) matching zeltalabs.com/favicon.ico
    const blocks: [number, number, string][] = [
      [0, 0, "#fbbf24"],
      [1, 0, "#fb7185"],
      [1, 1, "#4f46e5"],
      [1, 2, "#38bdf8"],
      [2, 2, "#22d3ee"],
      // Mosaic "T"
      [3.3, 0, "#c084fc"],
      [4.3, 0, "#818cf8"],
      [5.3, 0, "#38bdf8"],
      [4.3, 1, "#fbbf24"],
      [4.3, 2, "#fb7185"],
    ];
    blocks.forEach(([bx, by, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(ox + bx * s, oy + by * s, s, s);
    });
  });

  makeLogo("int_logo_demons", (ctx) => {
    // Official DeMons (DMZ) black badge with cyan -> orange -> pink crown-eye emblem
    rrect(ctx, 1, 1, 20, 20, 4.8, "#000000");
    const g = ctx.createLinearGradient(3, 12, 19, 10);
    g.addColorStop(0, "#2dd4bf");
    g.addColorStop(0.5, "#f97316");
    g.addColorStop(1, "#ec4899");
    ctx.fillStyle = g;
    // 3-point crown above the eye
    ctx.beginPath();
    ctx.moveTo(6.9, 9.6);
    ctx.lineTo(5.6, 5.2);
    ctx.lineTo(8.8, 7.3);
    ctx.lineTo(11, 3.0);
    ctx.lineTo(13.2, 7.3);
    ctx.lineTo(16.4, 5.2);
    ctx.lineTo(15.1, 9.6);
    ctx.quadraticCurveTo(11, 8.2, 6.9, 9.6);
    ctx.closePath();
    ctx.fill();
    // Stylized almond eye
    ctx.beginPath();
    ctx.moveTo(3.4, 14.2);
    ctx.quadraticCurveTo(11, 7.8, 18.6, 14.2);
    ctx.quadraticCurveTo(11, 20.4, 3.4, 14.2);
    ctx.closePath();
    ctx.fill();
    // Black circular pupil cutout
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(11, 14.1, 2.75, 0, Math.PI * 2);
    ctx.fill();
  });

  // Modern Office Cubicle (partition wall, L-desk, dual monitor, chair)
  {
    const [c, ctx] = makeCanvas(32, 26);
    shadowEllipse(ctx, 16, 23, 14.5, 2.6, 0.25);
    // Frosted top partition panel
    rrect(ctx, 2, 2, 28, 12, 1.8, "#64748b");
    rrect(ctx, 3.2, 3.2, 25.6, 5.2, 1, "#bae6fd");
    // Desk surface
    rrect(ctx, 3.5, 11.5, 25, 8, 1.5, "#d6b48e");
    strokeRRect(ctx, 3.5, 11.5, 25, 8, 1.5, "#5c3b1e", 0.7);
    // Dual monitors
    rrect(ctx, 7.5, 6.8, 7.5, 5.2, 0.8, "#0f172a");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(8.3, 7.6, 5.9, 3.4);
    rrect(ctx, 17, 6.8, 7.5, 5.2, 0.8, "#0f172a");
    ctx.fillStyle = "#a78bfa"; ctx.fillRect(17.8, 7.6, 5.9, 3.4);
    // Office chair front
    rrect(ctx, 12, 18.5, 8, 5, 1.8, "#1e293b");
    register(scene, "int_cubicle", c);
  }

  // Corporate Pantry Espresso / Coffee Machine Counter
  {
    const [c, ctx] = makeCanvas(30, 24);
    shadowEllipse(ctx, 15, 21.5, 13.5, 2.4, 0.25);
    rrect(ctx, 2, 10.5, 26, 10.5, 1.5, "#475569");
    rrect(ctx, 1.5, 9, 27, 3, 1, "#e2e8f0");
    // Stainless espresso unit
    rrect(ctx, 6, 2.2, 12, 8.2, 1.4, "#1e293b");
    rrect(ctx, 7.5, 3.5, 9, 2.8, 0.6, "#cbd5e1");
    ctx.fillStyle = "#ef4444"; ctx.fillRect(8.5, 4.4, 1.2, 1);
    ctx.fillStyle = "#22c55e"; ctx.fillRect(10.5, 4.4, 1.2, 1);
    // Stacked mugs
    rrect(ctx, 20.5, 6.2, 4, 3.4, 0.6, "#fef9c3");
    rrect(ctx, 20.5, 3.2, 4, 3.2, 0.6, "#f472b6");
    register(scene, "int_coffee_machine", c);
  }

  // Cozy Third-Wave Cafe Espresso Bar, Grinder, V60, POS, Tip Jar & Glass Pastry Display
  {
    const [c, ctx] = makeCanvas(46, 26);
    shadowEllipse(ctx, 23, 23.2, 21.5, 3, 0.3);
    const wood = ctx.createLinearGradient(0, 8, 0, 22);
    wood.addColorStop(0, "#92400e");
    wood.addColorStop(1, "#3b1c0a");
    rrect(ctx, 1.8, 8.5, 42.4, 13.5, 2.4, wood);
    strokeRRect(ctx, 1.8, 8.5, 42.4, 13.5, 2.4, "#1f0c02", 0.9);
    // Vertical slatted oak detail
    ctx.fillStyle = "rgba(255,250,235,0.1)";
    for (let x = 4.5; x <= 40.5; x += 3.6) ctx.fillRect(x, 10, 1.3, 10.6);
    // Marble counter top with top-left glint
    const marb = ctx.createLinearGradient(1, 5.5, 45, 10);
    marb.addColorStop(0, "#ffffff");
    marb.addColorStop(1, "#cbd5e1");
    rrect(ctx, 1.2, 6, 43.6, 4, 1.6, marb);
    strokeRRect(ctx, 1.2, 6, 43.6, 4, 1.6, "#64748b", 0.65);
    // 2-group commercial espresso machine (left) + gauge
    rrect(ctx, 3.5, 1.2, 9.8, 6.4, 1, "#334155");
    rrect(ctx, 4.6, 2.2, 7.6, 2.2, 0.4, "#e2e8f0");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(5.2, 5.1, 1.5, 1.2);
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(10.0, 5.1, 1.5, 1.2);
    // Conical burr grinder hopper
    rrect(ctx, 14.2, 3.2, 3.2, 4.4, 0.6, "#1e293b");
    rrect(ctx, 14.5, 1.4, 2.6, 2.2, 0.5, "rgba(120,53,15,0.85)");
    // V60 pour-over + ceramic cup stack
    rrect(ctx, 18.2, 4.3, 2.4, 3.2, 0.6, "#f8fafc");
    ctx.fillStyle = "#78350f"; ctx.fillRect(18.6, 5.6, 1.6, 1.4);
    // Sleek matte-black POS touchscreen + card tap terminal
    rrect(ctx, 21.8, 2.0, 6.2, 5.2, 0.8, "#0f172a");
    ctx.fillStyle = "#34d399"; ctx.fillRect(22.7, 2.8, 4.4, 2.8);
    // Tiny tip jar
    rrect(ctx, 28.8, 4.6, 2.0, 2.8, 0.6, "rgba(224,242,254,0.75)");
    ctx.fillStyle = "#4ade80"; ctx.fillRect(29.2, 5.4, 1.2, 1.2);
    // Glass pastry display case (right) with croissants & muffins
    rrect(ctx, 31.8, 2.0, 10.6, 5.4, 1.4, "rgba(186,230,253,0.58)");
    strokeRRect(ctx, 31.8, 2.0, 10.6, 5.4, 1.4, "#e0f2fe", 0.75);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath(); ctx.moveTo(33, 2.4); ctx.lineTo(35.2, 2.4); ctx.lineTo(32.5, 6.8); ctx.lineTo(31.9, 6.8); ctx.closePath(); ctx.fill();
    rrect(ctx, 33.2, 4.8, 2.6, 1.8, 0.7, "#d97706");
    rrect(ctx, 36.4, 4.4, 2.2, 2.2, 0.7, "#78350f");
    rrect(ctx, 39.2, 4.8, 2.2, 1.8, 0.6, "#f472b6");
    register(scene, "int_cafe_counter", c);
  }

  // ---- NEW 32-BIT HD + 3D CGI PROPS (Phase 1 & 2) ----

  // 4 Unique Personalized Office Cubicles (Backend, Design, AI/ML, DevOps/QA)
  const makeCubicle = (
    key: string,
    chairColor: string,
    drapeColor: string,
    drawDetails: (ctx: CanvasRenderingContext2D) => void
  ) => {
    const [c, ctx] = makeCanvas(32, 26);
    shadowEllipse(ctx, 16, 23, 14.5, 2.6, 0.28);
    // Acoustic felt divider + frosted glass top cap
    const felt = ctx.createLinearGradient(2, 2, 2, 14);
    felt.addColorStop(0, "#64748b");
    felt.addColorStop(1, "#334155");
    rrect(ctx, 2, 2, 28, 12, 1.8, felt);
    rrect(ctx, 3.2, 3.0, 25.6, 4.8, 1, "rgba(186,230,253,0.72)");
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(5, 3.4, 6, 3.8);
    // Side wing partitions
    rrect(ctx, 2, 8, 2.2, 11.5, 0.8, "#475569");
    rrect(ctx, 27.8, 8, 2.2, 11.5, 0.8, "#475569");
    // Desk surface with oak grain
    const oak = ctx.createLinearGradient(3.5, 11, 28.5, 19);
    oak.addColorStop(0, "#e2c49e");
    oak.addColorStop(1, "#b48657");
    rrect(ctx, 3.5, 11.5, 25, 8, 1.5, oak);
    strokeRRect(ctx, 3.5, 11.5, 25, 8, 1.5, "#5c3b1e", 0.72);
    // Unique workstation details per employee
    drawDetails(ctx);
    // Ergonomic chair + draped hoodie/tote/vest accent
    rrect(ctx, 12, 18.2, 8, 5.2, 1.8, chairColor);
    strokeRRect(ctx, 12, 18.2, 8, 5.2, 1.8, "#0f172a", 0.65);
    rrect(ctx, 13.1, 18.4, 5.8, 2.0, 0.8, drapeColor);
    register(scene, key, c);
  };

  makeCubicle("int_cubicle_dev", "#1e293b", "#475569", (ctx) => {
    // Vertical + horizontal dual terminal monitors
    rrect(ctx, 6.2, 5.2, 4.8, 7.6, 0.7, "#0f172a");
    ctx.fillStyle = "#22c55e"; ctx.fillRect(7.0, 6.0, 3.2, 5.8);
    ctx.fillStyle = "#052e16"; ctx.fillRect(7.3, 7.2, 2.6, 0.7); ctx.fillRect(7.3, 9.2, 2.0, 0.7);
    rrect(ctx, 12.2, 6.6, 9.2, 5.8, 0.7, "#0f172a");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(13.0, 7.4, 7.6, 4.0);
    // Mechanical keyboard, steel water bottle & Rubik's cube
    rrect(ctx, 11.5, 14.2, 7.8, 2.0, 0.4, "#e2e8f0");
    rrect(ctx, 23.0, 12.6, 2.2, 4.2, 0.8, "#94a3b8");
    rrect(ctx, 5.8, 13.8, 2.4, 2.4, 0.3, "#ef4444");
    ctx.fillStyle = "#facc15"; ctx.fillRect(7.0, 13.8, 1.2, 1.2);
  });

  makeCubicle("int_cubicle_design", "#cbd5e1", "#f472b6", (ctx) => {
    // Wide color-accurate display showing UI wireframe cards
    rrect(ctx, 8.8, 5.8, 13.8, 6.8, 0.8, "#0f172a");
    rrect(ctx, 9.7, 6.6, 12.0, 5.0, 0.5, "#f8fafc");
    ctx.fillStyle = "#f472b6"; ctx.fillRect(10.5, 7.4, 4.2, 3.4);
    ctx.fillStyle = "#a78bfa"; ctx.fillRect(15.5, 7.4, 5.2, 1.5);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(15.5, 9.4, 3.6, 1.4);
    // Drawing tablet, swatch fan, matcha mug & tiny pastel succulent
    rrect(ctx, 10.6, 14.0, 6.8, 3.2, 0.6, "#334155");
    rrect(ctx, 22.8, 13.4, 2.4, 2.6, 0.7, "#86efac");
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(5.8, 14.4, 1.6, 2.4);
    ctx.fillStyle = "#f472b6"; ctx.fillRect(7.0, 14.0, 1.6, 2.4);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.arc(24.5, 11.4, 1.8, 0, Math.PI * 2); ctx.fill();
  });

  makeCubicle("int_cubicle_ai", "#1e3a5f", "#1e293b", (ctx) => {
    // Laptop on riser + node-graph secondary display
    rrect(ctx, 6.2, 6.5, 8.2, 5.6, 0.7, "#0f172a");
    ctx.fillStyle = "#a78bfa"; ctx.fillRect(7.0, 7.3, 6.6, 3.8);
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.arc(8.5, 8.6, 0.9, 0, Math.PI * 2); ctx.arc(11.6, 9.8, 0.9, 0, Math.PI * 2); ctx.fill();
    rrect(ctx, 16.5, 7.6, 7.6, 4.8, 0.6, "#cbd5e1");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(17.3, 8.4, 6.0, 3.2);
    // Highlighted paper stack + vintage mug + cork sticky notes
    rrect(ctx, 5.6, 13.6, 4.8, 3.4, 0.4, "#fef9c3");
    ctx.fillStyle = "#facc15"; ctx.fillRect(6.2, 14.6, 3.2, 0.7);
    rrect(ctx, 22.8, 13.8, 2.4, 2.6, 0.7, "#f97316");
    ctx.fillStyle = "#f472b6"; ctx.fillRect(24.8, 3.4, 2.0, 2.0);
    ctx.fillStyle = "#fde047"; ctx.fillRect(22.2, 3.6, 2.0, 2.0);
  });

  makeCubicle("int_cubicle_qa", "#334155", "#f97316", (ctx) => {
    // Wide CI/uptime split-screen display (green passing bars!)
    rrect(ctx, 7.2, 6.0, 16.0, 6.4, 0.8, "#0f172a");
    ctx.fillStyle = "#14532d"; ctx.fillRect(8.0, 6.8, 14.4, 4.8);
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(8.8, 9.4, 2.2, 1.6);
    ctx.fillRect(11.8, 8.0, 2.2, 3.0);
    ctx.fillRect(14.8, 7.4, 2.2, 3.6);
    ctx.fillRect(17.8, 8.8, 3.8, 2.2);
    // Sticky checklist, tiny yellow rubber duck & iced coffee
    rrect(ctx, 6.0, 14.0, 3.8, 3.2, 0.4, "#fef08a");
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.arc(21.5, 14.8, 1.5, 0, Math.PI * 2); ctx.fill();
    rrect(ctx, 24.2, 13.0, 2.2, 3.4, 0.6, "#78350f");
    ctx.fillStyle = "#e0f2fe"; ctx.fillRect(25.1, 11.4, 0.6, 2.0);
  });

  // Oval Executive Conference Roundtable (center speakerphone puck, laptops, water pitcher & glasses)
  {
    const [c, ctx] = makeCanvas(48, 28);
    shadowEllipse(ctx, 24, 24, 22, 3.2, 0.28);
    [8, 23, 38].forEach((cx) => rrect(ctx, cx - 2, 2.2, 4.6, 4.8, 1.2, "#451a03"));
    rrect(ctx, 6, 17, 2.5, 7, 0.6, "#3b1c0a");
    rrect(ctx, 39, 17, 2.5, 7, 0.6, "#3b1c0a");
    shadowEllipse(ctx, 24, 23.8, 21.5, 4.0, 0.3);
    // Back ergonomic chairs
    [9, 21.5, 34].forEach((cx) => {
      rrect(ctx, cx, 2.2, 5.2, 5.4, 1.4, "#1e293b");
      strokeRRect(ctx, cx, 2.2, 5.2, 5.4, 1.4, "#475569", 0.6);
    });
    // Pedestal base
    rrect(ctx, 11, 16, 3.2, 6, 0.8, "#334155");
    rrect(ctx, 33.8, 16, 3.2, 6, 0.8, "#334155");
    // Oval walnut tabletop
    const top = ctx.createLinearGradient(3, 6, 45, 19);
    top.addColorStop(0, "#d29660");
    top.addColorStop(0.6, "#a4602e");
    top.addColorStop(1, "#6b3714");
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.ellipse(24, 12.8, 21.5, 6.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2b1204"; ctx.lineWidth = 0.9; ctx.stroke();
    // Recessed brushed-steel cable grommet & speakerphone puck
    rrect(ctx, 20.5, 11.4, 7.0, 2.8, 1.0, "#475569");
    ctx.fillStyle = "#34d399";
    ctx.beginPath(); ctx.arc(24, 12.8, 0.9, 0, Math.PI * 2); ctx.fill();
    // 3 angled laptops, water pitcher & tumblers, notebooks
    rrect(ctx, 8.2, 9.5, 5.8, 3.6, 0.6, "#0f172a");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(8.9, 10.1, 4.4, 2.2);
    rrect(ctx, 33.8, 9.5, 5.8, 3.6, 0.6, "#0f172a");
    ctx.fillStyle = "#a78bfa"; ctx.fillRect(34.5, 10.1, 4.4, 2.2);
    rrect(ctx, 16.0, 14.2, 4.8, 2.8, 0.5, "#f8fafc");
    rrect(ctx, 29.0, 14.0, 4.8, 2.8, 0.5, "#fef3c7");
    rrect(ctx, 25.4, 8.2, 2.4, 3.4, 0.9, "rgba(186,230,253,0.88)");
    register(scene, "int_round_table", c);
  }

  // 75-Inch Wall-Mounted Conference Room TV (live sprint architecture slide)
  {
    const [c, ctx] = makeCanvas(44, 20);
    rrect(ctx, 1.5, 1.5, 41, 17, 1.6, "#0f172a");
    strokeRRect(ctx, 1.5, 1.5, 41, 17, 1.6, "#64748b", 0.8);
    const scr = ctx.createLinearGradient(3, 3, 41, 17);
    scr.addColorStop(0, "#0c4a6e");
    scr.addColorStop(1, "#1e1b4b");
    rrect(ctx, 3.2, 3.2, 37.6, 13.6, 0.8, scr);
    // Clean mini bar chart + node roadmap diagram
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(6, 10.5, 3.2, 4.2);
    ctx.fillStyle = "#34d399"; ctx.fillRect(10.5, 8.2, 3.2, 6.5);
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(15.0, 6.2, 3.2, 8.5);
    rrect(ctx, 22, 5.8, 7, 3.8, 0.8, "#a78bfa");
    rrect(ctx, 31.5, 5.8, 6.5, 3.8, 0.8, "#38bdf8");
    ctx.fillStyle = "#e2e8f0"; ctx.fillRect(29, 7.3, 2.5, 0.8);
    rrect(ctx, 22, 11.4, 16, 1.4, 0.5, "rgba(226,232,240,0.45)");
    register(scene, "int_conf_tv", c);
  }

  // Office Water Cooler Dispenser (translucent blue jug + taps)
  {
    const [c, ctx] = makeCanvas(16, 26);
    shadowEllipse(ctx, 8, 23.8, 5.5, 1.8, 0.24);
    rrect(ctx, 3.5, 11.5, 9, 12, 1.2, "#e2e8f0");
    strokeRRect(ctx, 3.5, 11.5, 9, 12, 1.2, "#64748b", 0.7);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(5.2, 14.5, 1.6, 1.6);
    ctx.fillStyle = "#3b82f6"; ctx.fillRect(9.2, 14.5, 1.6, 1.6);
    const jug = ctx.createLinearGradient(4, 2, 12, 12);
    jug.addColorStop(0, "#7dd3fc");
    jug.addColorStop(1, "#0284c7");
    rrect(ctx, 3.8, 2.2, 8.4, 9.6, 2.8, jug);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(5.0, 3.5, 1.5, 6.5);
    register(scene, "int_water_cooler", c);
  }

  // Multifunction Office Printer / Scanner Station
  {
    const [c, ctx] = makeCanvas(22, 22);
    shadowEllipse(ctx, 11, 19.6, 9, 2.2, 0.25);
    rrect(ctx, 2.5, 9.5, 17, 10, 1.2, "#475569");
    rrect(ctx, 2.5, 4.5, 17, 6.8, 1.4, "#e2e8f0");
    strokeRRect(ctx, 2.5, 4.5, 17, 6.8, 1.4, "#334155", 0.7);
    rrect(ctx, 5.5, 11.2, 11, 2.2, 0.5, "#f8fafc");
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.arc(16.8, 7.6, 0.9, 0, Math.PI * 2); ctx.fill();
    rrect(ctx, 6.5, 2.6, 9, 2.2, 0.4, "#f8fafc");
    register(scene, "int_printer", c);
  }

  // Contact Cafe Wall Chalkboard Menu
  {
    const [c, ctx] = makeCanvas(42, 18);
    rrect(ctx, 1, 1, 40, 16, 1.6, "#78350f");
    rrect(ctx, 2.5, 2.5, 37, 13, 0.8, "#0f172a");
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(5.5, 4.5, 9, 1.3);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(5.5, 7.4, 13, 1.0);
    ctx.fillRect(5.5, 9.8, 11, 1.0);
    ctx.fillRect(5.5, 12.2, 12.5, 1.0);
    ctx.fillStyle = "#34d399";
    ctx.fillRect(24, 4.5, 9, 1.3);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(24, 7.4, 12, 1.0);
    ctx.fillRect(24, 9.8, 10, 1.0);
    ctx.fillRect(24, 12.2, 11.5, 1.0);
    register(scene, "int_menu_board", c);
  }

  // Cafe Self-Serve Condiment & Napkin Stand
  {
    const [c, ctx] = makeCanvas(22, 20);
    shadowEllipse(ctx, 11, 18, 9, 2.2, 0.24);
    rrect(ctx, 3, 7, 16, 10.5, 1.2, "#78350f");
    strokeRRect(ctx, 3, 7, 16, 10.5, 1.2, "#2b1204", 0.75);
    rrect(ctx, 2.2, 5.5, 17.6, 2.6, 0.9, "#e2e8f0");
    // Napkin box, sugar jar & oat milk carton
    rrect(ctx, 4.5, 2.8, 4.0, 3.0, 0.5, "#334155");
    rrect(ctx, 10.0, 3.0, 3.0, 2.8, 0.7, "#fde68a");
    rrect(ctx, 14.5, 2.0, 3.2, 3.8, 0.5, "#bae6fd");
    register(scene, "int_condiment_stand", c);
  }

  // 4 Unique Contact Cafe Tables (zero repeated tabletops!)
  const makeCafeTable = (key: string, drawTop: (ctx: CanvasRenderingContext2D) => void) => {
    const [c, ctx] = makeCanvas(28, 22);
    shadowEllipse(ctx, 14, 19.2, 12.5, 3, 0.28);
    // Flanking chairs
    rrect(ctx, 2, 9, 4.5, 6.5, 1.2, "#475569");
    strokeRRect(ctx, 2, 9, 4.5, 6.5, 1.2, "#0f172a", 0.65);
    rrect(ctx, 21.5, 9, 4.5, 6.5, 1.2, "#475569");
    strokeRRect(ctx, 21.5, 9, 4.5, 6.5, 1.2, "#0f172a", 0.65);
    // Oak pedestal & tabletop
    rrect(ctx, 7.5, 13, 1.8, 6, 0.5, "#451a03");
    rrect(ctx, 18.7, 13, 1.8, 6, 0.5, "#451a03");
    const wood = ctx.createLinearGradient(6, 5, 22, 13);
    wood.addColorStop(0, "#d9a473");
    wood.addColorStop(1, "#9a5425");
    rrect(ctx, 5.5, 5.5, 17, 9, 2.2, wood);
    strokeRRect(ctx, 5.5, 5.5, 17, 9, 2.2, "#3b1c0a", 0.8);
    drawTop(ctx);
    register(scene, key, c);
  };

  makeCafeTable("int_cafe_laptop", (ctx) => {
    // Silver laptop glowing + sage latte mug + backpack shadow accent
    rrect(ctx, 8.2, 7.2, 7.2, 4.4, 0.6, "#1e293b");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(9.0, 7.9, 5.6, 2.8);
    rrect(ctx, 17.6, 8.2, 2.8, 3.0, 0.8, "#86efac");
    rrect(ctx, 18.2, 14.2, 3.4, 4.4, 0.9, "#0f172a"); // backpack resting by leg
  });

  makeCafeTable("int_cafe_sketch", (ctx) => {
    // Drawing tablet + stylus + iced coffee + tiny succulent
    rrect(ctx, 8.0, 7.8, 6.8, 3.8, 0.6, "#334155");
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(8.8, 8.4, 5.2, 2.6);
    rrect(ctx, 16.4, 7.4, 2.4, 3.6, 0.6, "#78350f");
    ctx.fillStyle = "#fde047"; ctx.fillRect(17.2, 5.8, 0.6, 2.0);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.arc(19.8, 10.6, 1.4, 0, Math.PI * 2); ctx.fill();
  });

  makeCafeTable("int_cafe_pair", (ctx) => {
    // Two cappuccinos, shared croissant plate & warm glass candle
    rrect(ctx, 7.4, 8.2, 2.6, 2.6, 0.9, "#f8fafc");
    rrect(ctx, 18.0, 8.2, 2.6, 2.6, 0.9, "#f8fafc");
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath(); ctx.ellipse(14, 9.8, 3.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    rrect(ctx, 12.2, 8.8, 3.4, 1.8, 0.7, "#d97706");
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath(); ctx.arc(14, 7.0, 1.0, 0, Math.PI * 2); ctx.fill();
  });

  makeCafeTable("int_cafe_reader", (ctx) => {
    // Thick open paperback + espresso demitasse + sparkling water glass
    rrect(ctx, 7.8, 7.6, 6.2, 4.2, 0.5, "#fef9c3");
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(10.7, 7.6, 0.6, 4.2);
    rrect(ctx, 16.0, 8.6, 2.2, 2.4, 0.7, "#f8fafc");
    rrect(ctx, 19.0, 7.8, 2.0, 3.2, 0.5, "#bae6fd");
  });

  // 6 Extra Distinct Lazy-Loaded Indoor Human NPCs (4 dirs x 2 frames!)
  const indoorHumans: {
    key: string;
    skin: string;
    hair: string;
    hairStyle: "bob" | "short" | "bun" | "cap" | "wavy";
    top: string;
    accent: string;
    pants: string;
    shoes: string;
    apron?: string;
    glasses?: boolean;
  }[] = [
    { key: "npc_barista", skin: "#c99268", hair: "#1c1917", hairStyle: "bun", top: "#f8fafc", accent: "#065f46", pants: "#18181b", shoes: "#27272a", apron: "#065f46" },
    { key: "npc_receptionist", skin: "#f0c29c", hair: "#1f161a", hairStyle: "bob", top: "#334155", accent: "#fef3c7", pants: "#0f172a", shoes: "#1e293b" },
    { key: "npc_exec", skin: "#b87a4b", hair: "#1e293b", hairStyle: "short", top: "#1e3a8a", accent: "#f8fafc", pants: "#0f172a", shoes: "#451a03", glasses: true },
    { key: "npc_dev", skin: "#e0ab82", hair: "#18181b", hairStyle: "short", top: "#374151", accent: "#38bdf8", pants: "#1e293b", shoes: "#f8fafc", glasses: true },
    { key: "npc_designer", skin: "#d99f72", hair: "#292524", hairStyle: "wavy", top: "#d97706", accent: "#fef3c7", pants: "#1e293b", shoes: "#f8fafc" },
    { key: "npc_server", skin: "#9e653a", hair: "#111827", hairStyle: "cap", top: "#3f6212", accent: "#fef9c3", pants: "#292524", shoes: "#1c1917", apron: "#78350f" },
  ];

  indoorHumans.forEach((h) => {
    (["down", "up", "right", "left"] as const).forEach((dir) => {
      for (let f = 0; f < 2; f++) {
        const [c, ctx] = makeCanvas(18, 24);
        const bob = f === 1 ? -0.8 : 0;
        const step = f === 1 ? 1.0 : -1.0;
        if (dir === "left") {
          ctx.translate(18, 0);
          ctx.scale(-1, 1);
        }
        shadowEllipse(ctx, 9.6, 21.8, 6.2, 2.1, 0.32);

        if (dir === "down" || dir === "up") {
          rrect(ctx, 5.4, 16, 2.7, 4.8, 0.8, h.pants);
          rrect(ctx, 9.9, 16, 2.7, 4.8, 0.8, h.pants);
          rrect(ctx, 5.0, 19.6, 3.4, 2.1, 0.8, h.shoes);
          rrect(ctx, 9.6, 19.6, 3.4, 2.1, 0.8, h.shoes);
          rrect(ctx, 4.3, 9.8 + bob, 9.4, 7.2, 2.5, h.top);
          strokeRRect(ctx, 4.3, 9.8 + bob, 9.4, 7.2, 2.5, "#090d16", 0.72);
          if (dir === "down") {
            rrect(ctx, 7.8, 10.3 + bob, 2.4, 5.8, 0.7, h.accent);
            if (h.apron) {
              rrect(ctx, 5.2, 11.4 + bob, 7.6, 6.6, 1.0, h.apron);
              strokeRRect(ctx, 5.2, 11.4 + bob, 7.6, 6.6, 1.0, "#020617", 0.55);
            }
          }
          rrect(ctx, 2.6, 10.8 + bob, 2.1, 4.8, 0.9, h.top);
          rrect(ctx, 13.3, 10.8 + bob, 2.1, 4.8, 0.9, h.top);
          rrect(ctx, 4.7, 3.1 + bob, 8.6, 7.3, 3.2, h.skin);
          strokeRRect(ctx, 4.7, 3.1 + bob, 8.6, 7.3, 3.2, "#2b160c", 0.72);
          if (dir === "down") {
            ctx.fillStyle = "#0f172a";
            ctx.beginPath(); ctx.arc(7.1, 7.0 + bob, 0.85, 0, Math.PI * 2); ctx.arc(10.9, 7.0 + bob, 0.85, 0, Math.PI * 2); ctx.fill();
            if (h.glasses) {
              ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 0.7;
              ctx.strokeRect(5.9, 5.9 + bob, 2.4, 2.1);
              ctx.strokeRect(9.7, 5.9 + bob, 2.4, 2.1);
            }
            ctx.fillStyle = h.hair;
            if (h.hairStyle === "bun") { ctx.beginPath(); ctx.arc(9, 1.8 + bob, 2.5, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = h.hairStyle === "cap" ? "#365314" : h.hair;
            ctx.beginPath(); ctx.roundRect(4.2, 1.8 + bob, 9.6, 3.8, [3.2, 3.2, 1, 1]); ctx.fill();
            if (h.hairStyle === "cap") rrect(ctx, 3, 4.4 + bob, 12, 1.2, 0.6, "#1a2e05");
            if (h.hairStyle === "bob" || h.hairStyle === "wavy") {
              rrect(ctx, 4, 4.2 + bob, 1.4, 5, 0.6, h.hair);
              rrect(ctx, 12.6, 4.2 + bob, 1.4, 5, 0.6, h.hair);
            }
          } else {
            ctx.fillStyle = h.hairStyle === "cap" ? "#365314" : h.hair;
            ctx.beginPath(); ctx.roundRect(4.2, 1.9 + bob, 9.6, h.hairStyle === "bob" || h.hairStyle === "wavy" ? 7.6 : 6.4, [3.4, 3.4, 2, 2]); ctx.fill();
            if (h.hairStyle === "bun") { ctx.beginPath(); ctx.arc(9, 3.0 + bob, 2.4, 0, Math.PI * 2); ctx.fill(); }
          }
        } else {
          rrect(ctx, 7.6 - step, 16, 2.8, 4.8, 0.8, h.pants);
          rrect(ctx, 7.6 + step, 16, 2.8, 4.8, 0.8, h.pants);
          rrect(ctx, 5.4, 9.8 + bob, 7.2, 7.2, 2.4, h.top);
          strokeRRect(ctx, 5.4, 9.8 + bob, 7.2, 7.2, 2.4, "#090d16", 0.72);
          if (h.apron) rrect(ctx, 6.2, 11.4 + bob, 5.8, 6.2, 0.8, h.apron);
          rrect(ctx, 5.2, 3.1 + bob, 7.8, 7.3, 3.0, h.skin);
          strokeRRect(ctx, 5.2, 3.1 + bob, 7.8, 7.3, 3.0, "#2b160c", 0.72);
          ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(10.9, 6.9 + bob, 0.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = h.hairStyle === "cap" ? "#365314" : h.hair;
          ctx.beginPath(); ctx.roundRect(4.5, 1.8 + bob, 8.8, 3.8, [3.2, 3.2, 1, 1]); ctx.fill();
          if (h.hairStyle === "cap") rrect(ctx, 8.8, 4.4 + bob, 6.0, 1.2, 0.6, "#1a2e05");
        }
        register(scene, `${h.key}_${dir}_${f}`, c);
        if (dir === "down") register(scene, `${h.key}_${f}`, c);
      }
    });
  });

  // PlayStation Gaming Setup (wide TV, console, glowing blue LED)
  {
    const [c, ctx] = makeCanvas(36, 26);
    shadowEllipse(ctx, 18, 23, 16, 2.6, 0.28);
    // Low media console
    rrect(ctx, 3, 14, 30, 8, 1.8, "#1e293b");
    strokeRRect(ctx, 3, 14, 30, 8, 1.8, "#020617", 0.8);
    // Sleek PS5-inspired tower standing on console
    rrect(ctx, 25.5, 7, 5.5, 9.5, 1.4, "#f8fafc");
    ctx.fillStyle = "#0f172a"; ctx.fillRect(27.6, 7.6, 1.4, 8.2);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(27.4, 8.2, 0.6, 6.2); // iconic PS blue glow
    // Wide TV displaying neon game scene
    rrect(ctx, 4.5, 2.2, 19.5, 12.5, 1.4, "#0f172a");
    const tv = ctx.createLinearGradient(5, 3, 23, 14);
    tv.addColorStop(0, "#1d4ed8");
    tv.addColorStop(1, "#7c3aed");
    rrect(ctx, 5.6, 3.2, 17.3, 10.4, 0.8, tv);
    // Tiny DualSense icons
    ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(10, 18, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f472b6"; ctx.beginPath(); ctx.arc(14, 18, 1.4, 0, Math.PI * 2); ctx.fill();
    register(scene, "int_ps_station", c);
  }

  // Cricket Lounge Display (turf mat, bat, wickets & red ball)
  {
    const [c, ctx] = makeCanvas(28, 24);
    shadowEllipse(ctx, 14, 21.5, 12, 2.4, 0.25);
    // Turf base strip
    rrect(ctx, 2, 12, 24, 9, 2, "#15803d");
    strokeRRect(ctx, 2, 12, 24, 9, 2, "#14532d", 0.7);
    ctx.fillStyle = "#fef3c7"; ctx.fillRect(5, 16, 18, 1);
    // Three wooden stumps + bails
    [10, 13.5, 17].forEach((sx) => rrect(ctx, sx, 4, 1.6, 12, 0.5, "#fde68a"));
    rrect(ctx, 9.8, 3.4, 9, 1.2, 0.4, "#d97706");
    // Angled willow cricket bat
    ctx.save();
    ctx.translate(21, 13);
    ctx.rotate(0.45);
    rrect(ctx, -2, -10, 3.8, 11, 0.8, "#e6c38c");
    rrect(ctx, -0.8, -15, 1.6, 5.5, 0.5, "#0f172a");
    ctx.restore();
    // Red leather cricket ball
    ctx.fillStyle = "#dc2626";
    ctx.beginPath(); ctx.arc(6.5, 17.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef2f2"; ctx.fillRect(5.2, 17.2, 2.6, 0.6);
    register(scene, "int_cricket_corner", c);
  }

  // Music Corner (Vinyl Turntable + Studio Monitors for Hip-Hop / Rock / Indie)
  {
    const [c, ctx] = makeCanvas(32, 24);
    shadowEllipse(ctx, 16, 21.5, 14, 2.4, 0.26);
    // Wooden vinyl console
    rrect(ctx, 3, 10, 26, 11, 1.8, "#78350f");
    strokeRRect(ctx, 3, 10, 26, 11, 1.8, "#2b1204", 0.8);
    // Left & right speakers
    rrect(ctx, 4.5, 3.2, 5.8, 8.2, 1, "#1e293b");
    ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(7.4, 8.2, 1.8, 0, Math.PI * 2); ctx.fill();
    rrect(ctx, 21.7, 3.2, 5.8, 8.2, 1, "#1e293b");
    ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(24.6, 8.2, 1.8, 0, Math.PI * 2); ctx.fill();
    // Turntable deck + spinning vinyl disc
    rrect(ctx, 11.4, 6.2, 9.2, 5.2, 0.8, "#334155");
    ctx.fillStyle = "#09090b";
    ctx.beginPath(); ctx.arc(16, 8.8, 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath(); ctx.arc(16, 8.8, 1.0, 0, Math.PI * 2); ctx.fill();
    // Colorful vinyl record spines below
    ["#f43f5e", "#38bdf8", "#fbbf24", "#a78bfa", "#34d399"].forEach((col, i) => {
      rrect(ctx, 6 + i * 4.2, 13.5, 2.8, 6, 0.4, col);
    });
    register(scene, "int_vinyl_turntable", c);
  }

  // Mountain Peaks Travel Wall Mural / Display
  {
    const [c, ctx] = makeCanvas(34, 24);
    shadowEllipse(ctx, 17, 22, 15, 2.2, 0.24);
    rrect(ctx, 2, 2, 30, 18.5, 2, "#1e293b");
    const sky = ctx.createLinearGradient(0, 3, 0, 19);
    sky.addColorStop(0, "#0284c7");
    sky.addColorStop(0.6, "#7dd3fc");
    sky.addColorStop(1, "#fde68a");
    rrect(ctx, 3.5, 3.5, 27, 15.5, 1.2, sky);
    // Layered mountain range
    ctx.fillStyle = "#334155";
    ctx.beginPath(); ctx.moveTo(3.5, 19); ctx.lineTo(12, 8); ctx.lineTo(20, 19); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.moveTo(13, 19); ctx.lineTo(22.5, 6); ctx.lineTo(30.5, 19); ctx.closePath(); ctx.fill();
    // Snow caps
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(22.5, 6); ctx.lineTo(20, 9.8); ctx.lineTo(25, 9.8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(10, 11); ctx.lineTo(14, 11); ctx.closePath(); ctx.fill();
    register(scene, "int_mountain_poster", c);
  }

  // Anime & Sci-Fi Cinema Screen
  {
    const [c, ctx] = makeCanvas(38, 24);
    shadowEllipse(ctx, 19, 21.8, 17, 2.4, 0.28);
    rrect(ctx, 2, 2, 34, 18, 2, "#0f172a");
    strokeRRect(ctx, 2, 2, 34, 18, 2, "#ec4899", 0.9);
    const sc = ctx.createLinearGradient(3, 3, 35, 19);
    sc.addColorStop(0, "#312e81");
    sc.addColorStop(0.5, "#6d28d9");
    sc.addColorStop(1, "#db2777");
    rrect(ctx, 3.8, 3.8, 30.4, 14.4, 1, sc);
    // Glowing sci-fi planet & ring
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.arc(24, 10.5, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(24, 10.5, 6.8, 1.8, -0.3, 0, Math.PI * 2); ctx.stroke();
    // Tiny shooting stars
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(7, 6.5, 4, 0.8);
    ctx.fillRect(9.5, 12.5, 6, 0.8);
    register(scene, "int_cinema_screen", c);
  }

  // Classroom / College Chalkboard
  {
    const [c, ctx] = makeCanvas(40, 22);
    rrect(ctx, 1.5, 1.5, 37, 19, 1.8, "#78350f");
    rrect(ctx, 3.2, 3.2, 33.6, 15.6, 0.8, "#14532d");
    ctx.fillStyle = "rgba(248,250,252,0.75)";
    ctx.fillRect(6.5, 6.5, 14, 1.2);
    ctx.fillRect(6.5, 10, 20, 1.0);
    ctx.fillRect(6.5, 13.5, 11, 1.0);
    ctx.fillStyle = "#fde047";
    ctx.beginPath(); ctx.arc(31, 9.5, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14532d";
    ctx.beginPath(); ctx.arc(31, 9.5, 1.8, 0, Math.PI * 2); ctx.fill();
    register(scene, "int_school_board", c);
  }

  // Tall reference cases and low browsing shelves.
  for (const low of [false, true]) {
    const w = low ? 26 : 30;
    const h = low ? 19 : 31;
    const [c, ctx] = makeCanvas(w, h);
    shadowEllipse(ctx, w / 2, h - 3, w * 0.46, 2.5, 0.25);
    rrect(ctx, 1, 1, w - 2, h - 4, 1.8, "#542b19");
    rrect(ctx, 3, 3, w - 6, h - 8, 1, "#30201b");
    const colors = ["#b45309", "#0f766e", "#9f1239", "#4338ca", "#ca8a04", "#2563eb"];
    const rows = low ? 2 : 4;
    const rowHeight = low ? 5.5 : 6;
    for (let row = 0; row < rows; row++) {
      const y = 4 + row * rowHeight;
      for (let x = 4, i = 0; x < w - 6; x += 3.4, i++) {
        const height = rowHeight - 1.5 - ((i + row) % 3) * 0.45;
        rrect(ctx, x, y + rowHeight - 1 - height, 2.5, height, 0.4, colors[(i * 3 + row + i) % colors.length]);
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(x + 0.4, y + rowHeight - 2.5, 1.7, 0.5);
      }
      rrect(ctx, 2.5, y + rowHeight - 1, w - 5, 1.2, 0.4, "#a16238");
    }
    rrect(ctx, 0.5, 1, w - 1, 2, 1, "#b77942");
    register(scene, low ? "int_library_low_shelf" : "int_library_shelf", c);
  }

  // Library Study Table (open books, green banker's lamp & chairs)
  {
    const [c, ctx] = makeCanvas(48, 28);
    rrect(ctx, 3, 7, 42, 13, 2, "#573018");
    rrect(ctx, 4, 7.5, 40, 10, 1.5, "#a86535");
    for (const x of [7, 19, 31]) {
      rrect(ctx, x, 10, 8, 5, 0.6, "#fef3c7");
      ctx.fillStyle = "#b9a787";
      ctx.fillRect(x + 3.8, 10, 0.6, 5);
    }
    for (const x of [14, 36]) {
      rrect(ctx, x, 8, 4, 2.5, 1, "#059669");
      rrect(ctx, x + 1.2, 10.5, 1.5, 2, 0.4, "#eab308");
    }
    register(scene, "int_book_table", c);
  }

  // Seated variants retain each character's face and clothing, with a chair,
  // bent knees and feet drawn in place of the walking animation.
  for (const base of ["npc_human_0", "npc_human_1", "npc_human_2", "npc_human_3", "npc_human_4", "npc_dev", "npc_designer"]) {
    for (const dir of ["down", "up", "left", "right"]) {
      const sourceKey = `${base}_${dir}_0`;
      if (!scene.textures.exists(sourceKey)) continue;
      const source = scene.textures.get(sourceKey).getSourceImage() as CanvasImageSource;
      const [c, ctx] = makeCanvas(18, 24);
      shadowEllipse(ctx, 9, 22, 8, 2, 0.25);
      rrect(ctx, 2.5, 11, 13, 9, 2, "#70452e");
      rrect(ctx, 3.5, 12, 11, 5, 1.5, "#b77945");
      rrect(ctx, 4, 18, 2, 5, 0.6, "#55331f");
      rrect(ctx, 12, 18, 2, 5, 0.6, "#55331f");
      if (dir === "left" || dir === "right") {
        ctx.save();
        if (dir === "left") { ctx.translate(18, 0); ctx.scale(-1, 1); }
        rrect(ctx, 7, 17, 7, 3, 1, "#27364a");
        rrect(ctx, 11, 18, 3, 4, 1, "#27364a");
        rrect(ctx, 11, 21, 5, 2, 0.8, "#e2e8f0");
        ctx.restore();
      } else {
        for (const x of [5, 10]) {
          rrect(ctx, x, 17, 3.5, 4, 1, "#27364a");
          rrect(ctx, x - 0.5, 20.5, 4.5, 2.2, 0.8, "#e2e8f0");
        }
      }
      ctx.drawImage(source, 0, 0, 18 * HD_SCALE, 16 * HD_SCALE, 0, 3.5, 18, 16);
      if (dir === "up") {
        // Chair back in front of the seated person's lower torso.
        rrect(ctx, 3.5, 17.5, 11, 3.5, 1.2, "#70452e");
        rrect(ctx, 4.5, 18, 9, 1, 0.5, "#b77945");
      }
      register(scene, `${base}_seated_${dir}`, c);
    }
  }
}

/** Release interior-only GPU textures when returning outdoors to keep memory low. */
export function releaseInteriorTextures(scene: Phaser.Scene) {
  for (const key of INTERIOR_TEXTURE_KEYS) {
    if (scene.textures.exists(key)) {
      scene.textures.remove(key);
    }
  }
}

function generateTerrainTiles(scene: Phaser.Scene) {
  // Rich sunlit botanical park grass with organic blades, moss variation & warm blossoms
  const grassPal: [string, string, string][] = [
    ["#4b9952", "#3b7e43", "#6cc467"],
    ["#45914d", "#377640", "#64bc60"],
    ["#52a056", "#408647", "#74cc6d"],
    ["#47944f", "#397a41", "#68c064"],
  ];
  grassPal.forEach(([c1, c2, blade], i) => {
    const [c, ctx] = makeCanvas(16, 16);
    const g = ctx.createLinearGradient(0, 0, 16, 16);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 16);
    // Soft dappled shadow patches
    ctx.fillStyle = "rgba(20, 50, 28, 0.14)";
    ctx.beginPath();
    ctx.ellipse((i * 5 + 6) % 14, (i * 7 + 5) % 14, 4.5, 2.8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    drawGrain(ctx, 16, 16, 10 + i * 7, 14, 0.06, 0.07);
    // Crisp sunlit grass tufts
    ctx.strokeStyle = blade;
    ctx.lineWidth = 0.85;
    ctx.lineCap = "round";
    const gx = (i * 5 + 3) % 11 + 1.5;
    const gy = (i * 4 + 4) % 10 + 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + 2.2);
    ctx.lineTo(gx - 1.1, gy - 0.3);
    ctx.moveTo(gx, gy + 2.2);
    ctx.lineTo(gx + 1.0, gy + 0.1);
    ctx.stroke();
    if (i === 2) {
      ctx.fillStyle = "rgba(20,50,28,0.22)";
      ctx.beginPath(); ctx.arc(11.8, 6.2, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(11.5, 5.5, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.arc(11.5, 5.5, 0.6, 0, Math.PI * 2); ctx.fill();
    }
    if (i === 3) {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.arc(4.5, 11.5, 1.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath(); ctx.arc(4.5, 11.5, 0.5, 0, Math.PI * 2); ctx.fill();
    }
    register(scene, `tile_grass_${i}`, c);
  });

  // Architectural warm slate-concrete sidewalk (refined contrast — no blinding white grid!)
  for (let i = 0; i < 4; i++) {
    const [c, ctx] = makeCanvas(16, 16);
    const bases: [string, string][] = [
      ["#cbd2dc", "#b9c2cf"],
      ["#c5cdd8", "#b2bcc9"],
      ["#cfd6df", "#bcc5d2"],
      ["#c1c9d4", "#aeb8c6"],
    ];
    const [c1, c2] = bases[i];
    const g = ctx.createLinearGradient(0, 0, 16, 16);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 40 + i * 11, 14, 0.08, 0.06);
    // Subtle bevel joint (top-left sunlit, bottom-right recessed)
    ctx.fillStyle = "rgba(255,252,245,0.38)";
    ctx.fillRect(0, 0, 16, 0.65);
    ctx.fillRect(0, 0, 0.65, 16);
    ctx.fillStyle = "rgba(51,65,85,0.28)";
    ctx.fillRect(0, 15.35, 16, 0.65);
    ctx.fillRect(15.35, 0, 0.65, 16);
    // Micro paver seam for architectural scale
    if (i % 2 === 1) {
      ctx.fillStyle = "rgba(51,65,85,0.14)";
      ctx.fillRect(8, 1, 0.5, 14);
    }
    register(scene, `tile_sidewalk_${i}`, c);
  }

  // Sleek modern poured-concrete & honed terrazzo city plaza (4 subtle cool-grey tonal pavers — zero brown!)
  for (let i = 0; i < 4; i++) {
    const [c, ctx] = makeCanvas(16, 16);
    const pal: [string, string][] = [
      ["#d5dbe3", "#c5cdd8"],
      ["#cfd6df", "#bec7d3"],
      ["#dae0e7", "#c9d1dc"],
      ["#cbd3dd", "#bac3cf"],
    ];
    const [c1, c2] = pal[i];
    const g = ctx.createLinearGradient(0, 0, 16, 16);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 80 + i * 13, 18, 0.08, 0.07);
    // Crisp architectural concrete ashlar joints (staggered bond!)
    ctx.strokeStyle = "rgba(51, 65, 85, 0.22)";
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, 8); ctx.lineTo(16, 8);
    ctx.moveTo(8, 0); ctx.lineTo(8, 8);
    ctx.moveTo(4, 8); ctx.lineTo(4, 16);
    ctx.moveTo(12, 8); ctx.lineTo(12, 16);
    ctx.stroke();
    // Crisp sunlit top bevel edge
    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.fillRect(0.5, 0.5, 7, 0.7);
    ctx.fillRect(8.5, 0.5, 7, 0.7);
    ctx.fillRect(4.5, 8.5, 7, 0.7);
    register(scene, `tile_plaza_${i}`, c);
  }

  // Deep textured seamless charcoal-indigo asphalt roads (curbs & single center divider drawn in WorldScene!)
  {
    const [c, ctx] = makeCanvas(16, 16);
    ctx.fillStyle = "#232a37";
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 141, 24, 0.05, 0.12);
    // Subtle dark tire-track wear
    ctx.fillStyle = "rgba(10,14,22,0.16)";
    ctx.fillRect(0, 5, 16, 6);
    register(scene, "tile_road_h", c);
  }
  {
    const [c, ctx] = makeCanvas(16, 16);
    ctx.fillStyle = "#232a37";
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 159, 24, 0.05, 0.12);
    ctx.fillStyle = "rgba(10,14,22,0.16)";
    ctx.fillRect(5, 0, 6, 16);
    register(scene, "tile_road_v", c);
  }
  {
    const [c, ctx] = makeCanvas(16, 16);
    ctx.fillStyle = "#222936";
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 173, 22, 0.04, 0.1);
    register(scene, "tile_intersection", c);
  }
  // Refined weathered zebra crosswalks
  {
    const [c, ctx] = makeCanvas(16, 16);
    ctx.fillStyle = "#232a37";
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 191, 16, 0.04, 0.1);
    for (let x = 1.4; x < 15; x += 3.9) {
      rrect(ctx, x, 1.6, 2.2, 12.8, 0.4, "rgba(241,238,228,0.88)");
      ctx.fillStyle = "rgba(35,42,55,0.16)";
      ctx.fillRect(x, 6.2, 2.2, 1.2);
    }
    register(scene, "tile_crosswalk_h", c);
  }
  {
    const [c, ctx] = makeCanvas(16, 16);
    ctx.fillStyle = "#232a37";
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 211, 16, 0.04, 0.1);
    for (let y = 1.4; y < 15; y += 3.9) {
      rrect(ctx, 1.6, y, 12.8, 2.2, 0.4, "rgba(241,238,228,0.88)");
      ctx.fillStyle = "rgba(35,42,55,0.16)";
      ctx.fillRect(6.2, y, 1.2, 2.2);
    }
    register(scene, "tile_crosswalk_v", c);
  }

  // Modern architectural slate-concrete & steel-blue terrazzo border pavers (zero brown!)
  {
    const [c, ctx] = makeCanvas(16, 16);
    const bg = ctx.createLinearGradient(0, 0, 16, 16);
    bg.addColorStop(0, "#94a3b8");
    bg.addColorStop(1, "#64748b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 233, 14, 0.07, 0.09);
    // Double brushed-steel border inlay
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(0.6, 0.6, 14.8, 14.8);
    ctx.strokeStyle = "rgba(241,245,249,0.45)";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(1.5, 1.5, 13, 13);
    // Crisp dark-slate diamond + light concrete center + sky-blue glass tile
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(8, 2.2);
    ctx.lineTo(13.8, 8);
    ctx.lineTo(8, 13.8);
    ctx.lineTo(2.2, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(8, 4.2);
    ctx.lineTo(11.8, 8);
    ctx.lineTo(8, 11.8);
    ctx.lineTo(4.2, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.arc(8, 8, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.arc(7.6, 7.6, 0.7, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "tile_plaza_mosaic", c);
  }

  // Timber footbridge planks
  {
    const [c, ctx] = makeCanvas(16, 16);
    ctx.fillStyle = "#5c2808";
    ctx.fillRect(0, 0, 16, 16);
    for (let x = 0; x < 16; x += 4) {
      const wg = ctx.createLinearGradient(x, 0, x + 3, 16);
      wg.addColorStop(0, x % 8 === 0 ? "#c47d41" : "#b36c33");
      wg.addColorStop(1, "#854517");
      rrect(ctx, x + 0.3, 1.5, 3.4, 13, 0.4, wg);
      ctx.fillStyle = "rgba(255,235,205,0.28)";
      ctx.fillRect(x + 0.5, 2, 3, 0.6);
    }
    ctx.fillStyle = "#3f1804";
    ctx.fillRect(0, 0, 16, 1.8);
    ctx.fillRect(0, 14.2, 16, 1.8);
    register(scene, "tile_bridge", c);
  }

  // Authentic crisp 16-bit pixel-art animated water (4-frame classic RPG wave cycle, NEAREST filtered!)
  for (let f = 0; f < 4; f++) {
    const [c, ctx] = makePixelCanvas(16, 16);
    // Base classic 16-bit deep cerulean
    ctx.fillStyle = "#166294";
    ctx.fillRect(0, 0, 16, 16);

    // Subtle deep-water pixel dither blocks
    ctx.fillStyle = "#114d78";
    const dither: [number, number][] = [
      [1, 3], [5, 7], [9, 1], [13, 11], [3, 14], [11, 6], [7, 13], [14, 4],
    ];
    dither.forEach(([x, y]) => {
      ctx.fillRect((x + f) % 16, y, 2, 1);
    });

    // Mid-tone stepped wave bands scrolling smoothly right
    ctx.fillStyle = "#2282b8";
    const shift = f * 2;
    for (let x = 0; x < 16; x++) {
      const wave1 = (x + shift) % 16;
      const wave2 = (x + shift + 8) % 16;
      if (wave1 >= 1 && wave1 <= 6) ctx.fillRect(x, 3, 1, 1);
      if (wave1 >= 2 && wave1 <= 5) ctx.fillRect(x, 4, 1, 1);
      if (wave2 >= 1 && wave2 <= 6) ctx.fillRect(x, 11, 1, 1);
      if (wave2 >= 2 && wave2 <= 5) ctx.fillRect(x, 12, 1, 1);
      if ((x + shift + 4) % 16 >= 2 && (x + shift + 4) % 16 <= 5) ctx.fillRect(x, 7, 1, 1);
    }

    // Bright turquoise wave crest pixels
    ctx.fillStyle = "#48b0e0";
    ctx.fillRect((2 + shift) % 16, 3, 3, 1);
    ctx.fillRect((10 + shift) % 16, 11, 3, 1);
    ctx.fillRect((6 + shift) % 16, 7, 2, 1);

    // Crisp 16-bit highlight sparkles
    ctx.fillStyle = "#d8f6ff";
    if (f % 2 === 0) {
      ctx.fillRect((3 + shift) % 16, 3, 1, 1);
      ctx.fillRect((11 + shift) % 16, 11, 1, 1);
    } else {
      ctx.fillRect((7 + shift) % 16, 7, 1, 1);
      ctx.fillRect((14 + shift) % 16, 14, 1, 1);
    }
    registerPixel(scene, `tile_water_${f}`, c);
  }

  // Crisp 16-bit pixel shoreline / coastal foam overlays (north, south, west, east)
  const makeShore = (key: string, draw: (ctx: CanvasRenderingContext2D) => void) => {
    const [c, ctx] = makePixelCanvas(16, 16);
    draw(ctx);
    registerPixel(scene, key, c);
  };
  makeShore("shore_n", (ctx) => {
    ctx.fillStyle = "#475569"; ctx.fillRect(0, 0, 16, 2); // concrete seawall edge
    ctx.fillStyle = "#0e3d61"; ctx.fillRect(0, 2, 16, 2); // cast wall shadow on water
    ctx.fillStyle = "#3ba2d4"; ctx.fillRect(0, 4, 16, 1); // shallow water shelf
    ctx.fillStyle = "#e0f7ff"; // pixel seafoam dots
    [1, 2, 5, 6, 7, 10, 11, 14].forEach((x) => ctx.fillRect(x, 3, 1, 1));
  });
  makeShore("shore_s", (ctx) => {
    ctx.fillStyle = "#3ba2d4"; ctx.fillRect(0, 13, 16, 2);
    ctx.fillStyle = "#475569"; ctx.fillRect(0, 15, 16, 1);
    ctx.fillStyle = "#e0f7ff";
    [0, 3, 4, 8, 9, 12, 13].forEach((x) => ctx.fillRect(x, 14, 1, 1));
  });
  makeShore("shore_w", (ctx) => {
    ctx.fillStyle = "#475569"; ctx.fillRect(0, 0, 1, 16);
    ctx.fillStyle = "#0e3d61"; ctx.fillRect(1, 0, 2, 16);
    ctx.fillStyle = "#e0f7ff";
    [1, 2, 6, 7, 11, 12, 15].forEach((y) => ctx.fillRect(2, y, 1, 1));
  });
  makeShore("shore_e", (ctx) => {
    ctx.fillStyle = "#475569"; ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = "#3ba2d4"; ctx.fillRect(13, 0, 2, 16);
    ctx.fillStyle = "#e0f7ff";
    [0, 3, 4, 8, 9, 13, 14].forEach((y) => ctx.fillRect(14, y, 1, 1));
  });

  // Metro rail track
  {
    const [c, ctx] = makeCanvas(16, 16);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 0, 16, 16);
    drawGrain(ctx, 16, 16, 271, 20, 0.06, 0.14);
    for (let y = 1; y < 16; y += 4) {
      rrect(ctx, 1, y, 14, 2, 0.4, "#1e293b");
    }
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(3, 0, 1.8, 16);
    ctx.fillRect(11.2, 0, 1.8, 16);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(3.4, 0, 0.6, 16);
    ctx.fillRect(11.6, 0, 0.6, 16);
    register(scene, "tile_rail", c);
  }
}

/** Grand 4-frame animated Central Fountain (96×96 logical, 192×192 HD!) */
function generateFountainFrames(scene: Phaser.Scene) {
  for (let f = 0; f < 4; f++) {
    const [c, ctx] = makeCanvas(96, 96);
    const cx = 48;
    const cy = 50;

    // Angled golden-hour directional cast shadow + soft contact AO
    shadowEllipse(ctx, cx + 4.5, cy + 6.5, 45, 34, 0.28);
    shadowEllipse(ctx, cx, cy + 2.5, 43.5, 32.5, 0.22);

    // Subtle inlaid concrete apron ring underneath basin
    ctx.strokeStyle = "rgba(51, 65, 85, 0.42)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 0.5, 44.5, 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Sculpted architectural concrete outer wall thickness (gives real 3D height!)
    const wallGrad = ctx.createLinearGradient(cx - 42, cy, cx + 42, cy + 16);
    wallGrad.addColorStop(0, "#cbd5e1");
    wallGrad.addColorStop(0.5, "#94a3b8");
    wallGrad.addColorStop(1, "#64748b");
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3.2, 42, 31.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Sunlit carved architectural concrete rim top
    const stoneOuter = ctx.createLinearGradient(10, 14, 86, 82);
    stoneOuter.addColorStop(0, "#f8fafc");
    stoneOuter.addColorStop(0.45, "#e2e8f0");
    stoneOuter.addColorStop(1, "#94a3b8");
    ctx.fillStyle = stoneOuter;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 0.5, 42, 31.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Carved coping notches around outer rim
    ctx.strokeStyle = "rgba(51, 65, 85, 0.35)";
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 35.5, cy - 0.5 + Math.sin(a) * 25.5);
      ctx.lineTo(cx + Math.cos(a) * 41.5, cy - 0.5 + Math.sin(a) * 30.8);
      ctx.stroke();
    }

    // Inner recessed basin wall shadow
    ctx.fillStyle = "#164e63";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 0.8, 35.4, 25.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich deep sapphire-to-turquoise water basin
    const water = ctx.createRadialGradient(cx - 5, cy - 6, 3, cx, cy, 35);
    water.addColorStop(0, "#67e8f9");
    water.addColorStop(0.38, "#0ea5e9");
    water.addColorStop(0.78, "#0369a1");
    water.addColorStop(1, "#082f49");
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 0.2, 34.5, 24.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Submerged ceramic star mosaic peeking beneath water!
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 10);
      ctx.lineTo(cx + Math.cos(a) * 31, cy + Math.sin(a) * 21.5);
      ctx.stroke();
    }
    ctx.restore();

    // Animated expanding caustic water ripples
    const rPhase = f / 4;
    [0, 0.35, 0.7].forEach((offset) => {
      const p = (rPhase + offset) % 1;
      ctx.strokeStyle = `rgba(224, 247, 255, ${(1 - p) * 0.65})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 0.5, 9 + p * 24, 6.2 + p * 16.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle floating rose/marigold petals drifting in basin
    const petalDrift = f * 0.25;
    [
      [18, 9, "#fbcfe8"],
      [-21, 7, "#fde68a"],
      [14, -12, "#fda4af"],
      [-12, 14, "#fef3c7"],
      [25, -2, "#e0f2fe"],
    ].forEach(([px, py, col]) => {
      ctx.fillStyle = col as string;
      ctx.beginPath();
      ctx.ellipse(cx + (px as number) + petalDrift, cy + (py as number), 1.6, 1.0, 0.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Fluted carved granite pedestal with shadow side
    const pedGrad = ctx.createLinearGradient(cx - 7, cy - 16, cx + 7, cy);
    pedGrad.addColorStop(0, "#f1f5f9");
    pedGrad.addColorStop(0.55, "#cbd5e1");
    pedGrad.addColorStop(1, "#64748b");
    rrect(ctx, cx - 6.5, cy - 16, 13, 17, 2, pedGrad);
    strokeRRect(ctx, cx - 6.5, cy - 16, 13, 17, 2, "#334155", 0.75);

    // Second tier scalloped basin bowl
    const bowlUnder = ctx.createLinearGradient(cx - 18, cy - 16, cx + 18, cy - 6);
    bowlUnder.addColorStop(0, "#cbd5e1");
    bowlUnder.addColorStop(1, "#64748b");
    ctx.fillStyle = bowlUnder;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 13.8, 17.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 0.85;
    ctx.stroke();

    const tierGrad = ctx.createLinearGradient(cx - 17, cy - 23, cx + 17, cy - 10);
    tierGrad.addColorStop(0, "#f8fafc");
    tierGrad.addColorStop(1, "#94a3b8");
    ctx.fillStyle = tierGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 16.5, 17.5, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 17, 13.8, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy - 18.2, 8.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted bronze/brass finial spire
    const brass = ctx.createLinearGradient(cx - 3, cy - 31, cx + 3, cy - 16);
    brass.addColorStop(0, "#fef08a");
    brass.addColorStop(0.5, "#d97706");
    brass.addColorStop(1, "#78350f");
    rrect(ctx, cx - 3.2, cy - 30, 6.4, 14, 2, brass);
    strokeRRect(ctx, cx - 3.2, cy - 30, 6.4, 14, 2, "#451a03", 0.7);
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(cx, cy - 30.2, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 0.6;
    ctx.stroke();

    // 4 brass lip spouts + sparkling parabolic water arcs
    const jitter = f % 2 === 0 ? 0 : 1.5;
    [
      [-14.5, 3.5, -26, 15.5],
      [14.5, 3.5, 26, 15.5],
      [-10, 6.8, -16, 22],
      [10, 6.8, 16, 22],
    ].forEach(([sx, sy, ex, ey]) => {
      // Splash foam ring where arc lands
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.ellipse(cx + ex, cy - 13.5 + ey * 0.8, 3.2 + (f % 2) * 0.8, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(224,247,255,0.92)";
      ctx.lineWidth = 1.9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + sx, cy - 18 + sy);
      ctx.quadraticCurveTo(cx + (sx + ex) * 0.5, cy - 18 + sy - 5.5 + jitter, cx + ex, cy - 13.5 + ey * 0.8);
      ctx.stroke();
    });

    // Animated frothy main plume
    const jetH = 14 + (f % 2) * 3.2;
    const plume = ctx.createLinearGradient(cx, cy - 31 - jetH, cx, cy - 29);
    plume.addColorStop(0, "rgba(255,255,255,0.98)");
    plume.addColorStop(1, "rgba(186,230,253,0.75)");
    ctx.strokeStyle = plume;
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 31);
    ctx.lineTo(cx, cy - 31 - jetH);
    ctx.stroke();
    // Mist halo at peak
    const mist = ctx.createRadialGradient(cx, cy - 31 - jetH, 1, cx, cy - 31 - jetH, 9);
    mist.addColorStop(0, "rgba(255,255,255,0.72)");
    mist.addColorStop(1, "rgba(186,230,253,0)");
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.arc(cx, cy - 31 - jetH, 9, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling droplets
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    [0.35, 1.35, 2.25, 3.7, 4.85, 5.75].forEach((a, i) => {
      const dist = 5 + ((f * 3 + i * 2) % 8.5);
      const dx = cx + Math.cos(a) * dist;
      const dy = cy - 32 - jetH * 0.65 + Math.sin(a) * 5.2;
      ctx.beginPath();
      ctx.arc(dx, dy, 1.25, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4 Carved terracotta corner urn planters with lush botanical foliage & blossoms
    [
      [cx - 32, cy - 19],
      [cx + 32, cy - 19],
      [cx - 32, cy + 16.5],
      [cx + 32, cy + 16.5],
    ].forEach(([ux, uy]) => {
      shadowEllipse(ctx, ux + 1.2, uy + 2.5, 4.8, 2.2, 0.28);
      rrect(ctx, ux - 3.6, uy - 1, 7.2, 4.2, 1.2, "#9a3412");
      rrect(ctx, ux - 4, uy - 1.6, 8, 1.4, 0.6, "#c2410c");
      ctx.fillStyle = "#14532d";
      ctx.beginPath(); ctx.arc(ux, uy - 2.2, 4.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.arc(ux - 0.8, uy - 3, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fb7185";
      ctx.beginPath(); ctx.arc(ux - 1.5, uy - 3.2, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(ux + 1.6, uy - 1.6, 1.2, 0, Math.PI * 2); ctx.fill();
    });

    register(scene, `city_fountain_${f}`, c);
  }
}

function generateBuildingTextures(scene: Phaser.Scene) {
  // 1. WORK HQ — Bright Sunlit High-Rise Glass Skyscraper (pearl-white stone piers + sky-blue curtain wall!)
  {
    const w = 160;
    const h = 138;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 10, 18, w - 12, h - 18, 10, 0.22);
    shadowEllipse(ctx, w / 2 + 4, h - 3, w * 0.54, 10, 0.3);

    // Stepped sunlit penthouse crown & rooftop greenery terrace
    rrect(ctx, 30, 3, w - 60, 13, 3, "#f1f5f9");
    strokeRRect(ctx, 30, 3, w - 60, 13, 3, "#64748b", 0.9);
    rrect(ctx, 36, 6, w - 72, 7, 1.8, "#7dd3fc");
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    ctx.fillRect(38, 6.5, 22, 6);
    // Tiny rooftop hedge planters
    rrect(ctx, 17, 11.5, 11, 3.5, 1, "#22c55e");
    rrect(ctx, w - 28, 11.5, 11, 3.5, 1, "#16a34a");
    // Brushed-steel spire
    rrect(ctx, w / 2 - 1.2, 0, 2.4, 5, 1, "#94a3b8");

    // Bright pearl-white architectural frame & sky-reflecting curtain wall
    const tower = ctx.createLinearGradient(0, 14, w, h);
    tower.addColorStop(0, "#f8fafc");
    tower.addColorStop(0.5, "#e2e8f0");
    tower.addColorStop(1, "#cbd5e1");
    rrect(ctx, 6, 14, w - 12, h - 18, 4, tower);
    strokeRRect(ctx, 6, 14, w - 12, h - 18, 4, "#475569", 1.0);

    // Sky-blue tinted curtain-wall recess
    const glassCore = ctx.createLinearGradient(12, 18, w - 12, h - 30);
    glassCore.addColorStop(0, "#e0f2fe");
    glassCore.addColorStop(0.45, "#93c5fd");
    glassCore.addColorStop(1, "#3b82f6");
    rrect(ctx, 12, 18, w - 24, h - 46, 2.5, glassCore);

    // Floor-by-floor horizontal aluminum spandrels & bright office window panes
    for (let y = 21; y < h - 34; y += 13) {
      for (let x = 15; x < w - 22; x += 15) {
        drawGlassWindow(
          ctx,
          x,
          y,
          12,
          9.5,
          y < 58 ? "#f0f9ff" : "#dbeafe",
          y < 58 ? "#38bdf8" : "#0284c7",
          "#64748b"
        );
      }
      ctx.fillStyle = "rgba(241,245,249,0.75)";
      ctx.fillRect(12, y + 10, w - 24, 1.8);
    }

    // Crisp outer stone pilasters + sunlit edge sheen
    rrect(ctx, 6, 14, 7, h - 18, 2, "#f8fafc");
    rrect(ctx, w - 13, 14, 7, h - 18, 2, "#cbd5e1");
    // Diagonal sky reflection ribbon
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(22, 18); ctx.lineTo(54, 18); ctx.lineTo(20, 96); ctx.lineTo(12, 96); ctx.closePath();
    ctx.fill();
    // Grand sunlit double-height limestone lobby atrium
    rrect(ctx, 4, h - 30, w - 8, 26, 3, "#f1f5f9");
    strokeRRect(ctx, 4, h - 30, w - 8, 26, 3, "#475569", 0.9);
    // Flanking ground glass bays
    drawGlassWindow(ctx, 13, h - 25, 28, 17, "#fef9c3", "#38bdf8", "#64748b");
    drawGlassWindow(ctx, w - 41, h - 25, 28, 17, "#fef9c3", "#38bdf8", "#64748b");
    // Center glass revolving/double doors with aluminum canopy
    rrect(ctx, 48, h - 27, w - 96, 23, 2.5, "#1e293b");
    drawGlassWindow(ctx, 52, h - 24, 25, 20, "#e0f2fe", "#0ea5e9", "#475569");
    drawGlassWindow(ctx, 83, h - 24, 25, 20, "#e0f2fe", "#0ea5e9", "#475569");
    rrect(ctx, 40, h - 32, w - 80, 5.2, 2, "#334155");
    rrect(ctx, 44, h - 28, w - 88, 1.6, 0.8, "#cbd5e1");
    // Lobby entrance shrubs
    ctx.fillStyle = "#16a34a";
    ctx.beginPath(); ctx.arc(43, h - 8, 4.5, 0, Math.PI * 2); ctx.arc(w - 43, h - 8, 4.5, 0, Math.PI * 2); ctx.fill();

    register(scene, "bldg_sephora", c);
  }

  // 2. SKILLS LAB — Bright Futuristic Daylight R&D Engineering Lab (144×96)
  {
    const w = 144;
    const h = 96;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 8, 10, w - 10, h - 10, 9, 0.2);
    shadowEllipse(ctx, w / 2 + 4, h - 2.5, w * 0.52, 8, 0.28);

    // Bright glass atrium roofline with angled skylights
    rrect(ctx, 4, 6, w - 8, 23, 4, "#e2e8f0");
    strokeRRect(ctx, 4, 6, w - 8, 23, 4, "#475569", 0.9);
    rrect(ctx, 9, 9, w - 18, 16, 2, "#0284c7");
    // Clean white bezel sign band
    rrect(ctx, 32, 10, 80, 14, 2.2, "#0f172a");
    strokeRRect(ctx, 32, 10, 80, 14, 2.2, "#38bdf8", 1.0);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 9.5px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SKILLS LAB", w / 2, 17);
    // Flanking solar / circuit glyphs
    for (const x of [13, w - 25]) {
      rrect(ctx, x, 12, 12, 10, 1.5, "#0c4a6e");
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + 2, 18.5); ctx.lineTo(x + 5, 14.5); ctx.lineTo(x + 9.5, 16.5); ctx.stroke();
    }

    // Bright brushed-silver concrete body with cyan-teal glass ribbon windows
    const body = ctx.createLinearGradient(0, 28, w, h);
    body.addColorStop(0, "#f8fafc");
    body.addColorStop(0.55, "#e2e8f0");
    body.addColorStop(1, "#cbd5e1");
    rrect(ctx, 6, 28, w - 12, h - 32, 3, body);
    strokeRRect(ctx, 6, 28, w - 12, h - 32, 3, "#475569", 0.95);
    rrect(ctx, 4, 26.5, w - 8, 3.8, 1.5, "#0ea5e9");
    ctx.fillStyle = "#67e8f9";
    ctx.fillRect(6, 27, w - 12, 1.0);

    // Panoramic 2-storey lab windows showing glowing mint/cyan screens
    rrect(ctx, 13, 36, w - 26, 16, 2, "#0f172a");
    for (let x = 15; x < w - 24; x += 23) {
      drawGlassWindow(ctx, x, 38, 19, 12, "#e0f2fe", "#0ea5e9", "#334155");
    }
    rrect(ctx, 13, 57, w - 26, 14, 2, "#0f172a");
    for (let x = 15; x < w - 24; x += 23) {
      if (Math.abs(x + 9 - w / 2) < 22) continue;
      drawGlassWindow(ctx, x, 59, 19, 10, "#d1fae5", "#14b8a6", "#334155");
    }

    // Cantilevered aqua glass entrance canopy
    rrect(ctx, w / 2 - 23, h - 27, 46, 23, 3, "#0f172a");
    drawGlassWindow(ctx, w / 2 - 19, h - 23, 17, 19, "#e0f2fe", "#38bdf8", "#334155");
    drawGlassWindow(ctx, w / 2 + 2, h - 23, 17, 19, "#e0f2fe", "#38bdf8", "#334155");
    rrect(ctx, w / 2 - 28, h - 29, 56, 4.4, 2, "#0284c7");
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(w / 2 - 25, h - 28.4, 50, 1.1);

    register(scene, "bldg_zeltalabs", c);
  }

  // 3. PROJECTS STUDIO — Contemporary Alabaster Gallery & Cantilevered Roof (144×96)
  {
    const w = 144;
    const h = 96;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 8, 12, w - 10, h - 12, 9, 0.22);
    shadowEllipse(ctx, w / 2 + 4, h - 2.5, w * 0.52, 8, 0.28);

    // Sculptural dark-indigo cantilevered roof deck with warm skylight glow
    rrect(ctx, 2, 6, w - 4, 24, 3.5, "#1e1b4b");
    strokeRRect(ctx, 2, 6, w - 4, 24, 3.5, "#0f0b2e", 1);
    rrect(ctx, 9, 10, w - 18, 16, 2.5, "#312e81");
    strokeRRect(ctx, 9, 10, w - 18, 16, 2.5, "#f472b6", 1.1);
    ctx.fillStyle = "#fdf2f8";
    ctx.font = "bold 9.8px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PROJECT STUDIO", w / 2 + 6, 18.2);
    // Crisp angle-bracket logo mark
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(20, 14); ctx.lineTo(15, 18.2); ctx.lineTo(20, 22.4);
    ctx.moveTo(25, 14); ctx.lineTo(30, 18.2); ctx.lineTo(25, 22.4); ctx.stroke();

    // Crisp warm alabaster gallery concrete facade
    const body = ctx.createLinearGradient(0, 29, w, h);
    body.addColorStop(0, "#ffffff");
    body.addColorStop(0.55, "#f1f5f9");
    body.addColorStop(1, "#e2e8f0");
    rrect(ctx, 6, 29, w - 12, h - 33, 3, body);
    strokeRRect(ctx, 6, 29, w - 12, h - 33, 3, "#312e81", 0.95);
    // Violet-to-coral signature architectural trim bar
    const trim = ctx.createLinearGradient(4, 28, w - 4, 28);
    trim.addColorStop(0, "#6366f1");
    trim.addColorStop(0.5, "#ec4899");
    trim.addColorStop(1, "#fb923c");
    rrect(ctx, 4, 28, w - 8, 3.8, 1.5, trim);

    // Tall museum-glass exhibition windows showing miniature spotlighted podiums & framed art
    for (const [wx, artA, artB] of [
      [13, "#38bdf8", "#a855f7"],
      [101, "#fb923c", "#f472b6"],
    ] as const) {
      rrect(ctx, wx - 1, 37, 30, 41, 2, "#1e293b");
      drawGlassWindow(ctx, wx + 1, 39, 26, 37, "#1e1b4b", "#0f172a", "#475569");
      // Framed artwork + glowing podium inside window!
      rrect(ctx, wx + 6, 44, 16, 11, 1, artA);
      rrect(ctx, wx + 8, 46, 12, 7, 0.5, artB);
      rrect(ctx, wx + 10, 62, 8, 10, 0.8, "#f8fafc");
      ctx.fillStyle = "rgba(254,249,195,0.28)";
      ctx.beginPath(); ctx.moveTo(wx + 14, 39); ctx.lineTo(wx + 5, 62); ctx.lineTo(wx + 23, 62); ctx.closePath(); ctx.fill();
    }

    // Center gallery entry with sculptural pink/gold canopy
    rrect(ctx, w / 2 - 22, h - 30, 44, 26, 3, "#1e1b4b");
    drawGlassWindow(ctx, w / 2 - 18, h - 26, 16, 22, "#fce7f3", "#7c3aed", "#312e81");
    drawGlassWindow(ctx, w / 2 + 2, h - 26, 16, 22, "#fce7f3", "#7c3aed", "#312e81");
    rrect(ctx, w / 2 - 26, h - 32, 52, 4.8, 2, "#ec4899");
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(w / 2 - 21, h - 27.6, 42, 1.0);

    register(scene, "bldg_dashclicks", c);
  }

  // 4. GAMING ARCADE — Electric Multi-Tier Marquee, Neon Fins & Chasing Bulbs (152×96)
  {
    const w = 152;
    const h = 96;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 8, 12, w - 10, h - 12, 9, 0.24);
    shadowEllipse(ctx, w / 2 + 4, h - 2.5, w * 0.52, 8, 0.32);

    // Bold multi-tiered retro-modern marquee crowned with warm chasing bulbs!
    rrect(ctx, 3, 5, w - 6, 26, 4.5, "#1e1b4b");
    strokeRRect(ctx, 3, 5, w - 6, 26, 4.5, "#ec4899", 1.3);
    rrect(ctx, 8, 9, w - 16, 18, 3.5, "#0b0720");
    strokeRRect(ctx, 8, 9, w - 16, 18, 3.5, "#38bdf8", 1.4);
    // Warm marquee perimeter bulb dots
    for (let bx = 13; bx <= w - 13; bx += 12) {
      ctx.fillStyle = bx % 24 === 13 ? "#fde047" : "#f472b6";
      ctx.beginPath(); ctx.arc(bx, 7.2, 1.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#67e8f9";
    ctx.font = "bold 9.8px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GAMING ARCADE", w / 2, 18.2);
    // Crisp mini pixel joystick & heart icons flanking title
    rrect(ctx, 13, 18, 8, 2.5, 0.8, "#a78bfa");
    rrect(ctx, 16, 13.5, 2, 5, 0.6, "#e2e8f0");
    ctx.fillStyle = "#fb7185";
    ctx.beginPath(); ctx.arc(17, 13, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fb7185";
    ctx.beginPath(); ctx.arc(w - 19.5, 16.5, 2.1, 0, Math.PI * 2); ctx.arc(w - 15.8, 16.5, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w - 21.5, 17.2); ctx.lineTo(w - 17.6, 22); ctx.lineTo(w - 13.8, 17.2); ctx.closePath(); ctx.fill();

    // Rich violet-indigo facade with cyan/pink neon side fins
    const body = ctx.createLinearGradient(6, 30, w - 6, h);
    body.addColorStop(0, "#3730a3");
    body.addColorStop(0.55, "#241d5e");
    body.addColorStop(1, "#181340");
    rrect(ctx, 6, 30, w - 12, h - 34, 3, body);
    strokeRRect(ctx, 6, 30, w - 12, h - 34, 3, "#09071a", 1);
    rrect(ctx, 5, 32, 3, h - 39, 1, "#38bdf8");
    rrect(ctx, w - 8, 32, 3, h - 39, 1, "#ec4899");
    // Vibrant striped retro awning
    for (let x = 8; x < w - 12; x += 10) {
      rrect(ctx, x, 30, 5, 6.5, 0, "#ec4899");
      rrect(ctx, x + 5, 30, 5, 6.5, 0, "#fef3c7");
    }

    // Twin illuminated arcade cabinet display windows
    for (const [x, screen, accent] of [
      [13, "#06b6d4", "#f472b6"],
      [105, "#8b5cf6", "#38bdf8"],
    ] as const) {
      rrect(ctx, x, 41, 34, 38, 2, "#0c1028");
      strokeRRect(ctx, x, 41, 34, 38, 2, accent, 1.1);
      rrect(ctx, x + 3, 44, 28, 4, 1, accent);
      rrect(ctx, x + 5, 50, 24, 17, 2, screen);
      rrect(ctx, x + 7, 52, 20, 13, 1, "#0f172a");
      const sprite = ["0100010", "0011100", "0111110", "1101011", "1000001"];
      ctx.fillStyle = "#6ee7b7";
      sprite.forEach((row, y) => {
        for (let col = 0; col < row.length; col++) {
          if (row[col] === "1") ctx.fillRect(x + 11 + col * 1.7, 53 + y * 1.7, 1.7, 1.7);
        }
      });
      rrect(ctx, x + 2, 68, 30, 5, 1, "#49347a");
      rrect(ctx, x + 5.5, 64, 5, 4, 2, "#fb7185");
      rrect(ctx, x + 20, 68, 3, 2.5, 1, "#facc15");
      rrect(ctx, x + 25, 68, 3, 2.5, 1, "#38bdf8");
    }

    // Glowing glass double doors
    rrect(ctx, w / 2 - 21, h - 29, 42, 25, 3, "#0f0720");
    drawGlassWindow(ctx, w / 2 - 17, h - 25, 15, 21, "#fbcfe8", "#db2777", "#1e1b4b");
    drawGlassWindow(ctx, w / 2 + 2, h - 25, 15, 21, "#fbcfe8", "#db2777", "#1e1b4b");
    rrect(ctx, w / 2 - 1, h - 18, 2, 8, 1, "#67e8f9");
    rrect(ctx, 10, 82, 37, 2.2, 1, "#38bdf8");
    rrect(ctx, 105, 82, 37, 2.2, 1, "#ec4899");

    register(scene, "bldg_arcade", c);
  }

  // 5. EDUCATION — Grand Collegiate Campus Hall with Clock Tower, Columns & Arched Windows (144×96)
  {
    const w = 144;
    const h = 96;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 8, 12, w - 10, h - 12, 9, 0.24);
    shadowEllipse(ctx, w / 2 + 4, h - 2.5, w * 0.53, 8, 0.32);

    // Pitched slate-and-terracotta collegiate wing roofs
    const wingRoof = ctx.createLinearGradient(0, 12, 0, 32);
    wingRoof.addColorStop(0, "#b91c1c");
    wingRoof.addColorStop(1, "#7f1d1d");
    rrect(ctx, 3, 16, w - 6, 17, 3, wingRoof);
    strokeRRect(ctx, 3, 16, w - 6, 17, 3, "#450a0a", 0.9);
    // Subtle roof shingle ridges
    ctx.fillStyle = "rgba(255,240,220,0.14)";
    for (let x = 8; x < w - 8; x += 8) ctx.fillRect(x, 18, 1.2, 13);

    // Central raised domed clock cupola / bell tower (iconic university silhouette!)
    rrect(ctx, w / 2 - 20, 7, 40, 22, 2.5, "#f5efe6");
    strokeRRect(ctx, w / 2 - 20, 7, 40, 22, 2.5, "#7f1d1d", 0.85);
    // Classic sandstone dome cap + gold finial
    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.ellipse(w / 2, 8.5, 19, 7.5, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#450a0a";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    rrect(ctx, w / 2 - 1, 0.5, 2, 4.5, 0.5, "#fbbf24");
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.arc(w / 2, 1.2, 1.6, 0, Math.PI * 2); ctx.fill();

    // Neoclassical triangular pediment crest spanning tower front
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.moveTo(w / 2, 10);
    ctx.lineTo(w / 2 + 31, 29);
    ctx.lineTo(w / 2 - 31, 29);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 1.0;
    ctx.stroke();
    // Crisp clock face with gold bezel
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(w / 2, 21.5, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(w / 2, 21.5, 4.9, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#fef3c7"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(w / 2, 18.2); ctx.lineTo(w / 2, 21.5); ctx.lineTo(w / 2 + 2.8, 22.8); ctx.stroke();

    // Warm heritage sandstone & red-brick facade with crisp white corner quoins
    const body = ctx.createLinearGradient(0, 30, 0, h);
    body.addColorStop(0, "#f5e6d0");
    body.addColorStop(0.5, "#e6c9a2");
    body.addColorStop(1, "#cfa678");
    rrect(ctx, 6, 30, w - 12, h - 34, 2.5, body);
    strokeRRect(ctx, 6, 30, w - 12, h - 34, 2.5, "#7f1d1d", 0.9);
    // Subtle terracotta brick accent bands
    ctx.fillStyle = "rgba(153,27,27,0.16)";
    for (let y = 37; y < h - 10; y += 7) ctx.fillRect(7, y, w - 14, 1.5);
    // White sandstone corner quoins
    for (let qy = 33; qy < h - 8; qy += 9) {
      rrect(ctx, 6, qy, 5, 5.5, 0.5, "#fffaf0");
      rrect(ctx, w - 11, qy, 5, 5.5, 0.5, "#fffaf0");
    }
    // Crisp cornice beltline
    rrect(ctx, 4, 29, w - 8, 3.6, 1.2, "#991b1b");
    rrect(ctx, 4, 32, w - 8, 1.5, 0.4, "#fef3c7");
    // Mid-floor belt trim
    rrect(ctx, 6, 56, w - 12, 2.2, 0.4, "#fff7e6");

    // Symmetrical tall arched collegiate lecture/library windows (2 storeys!)
    for (const x of [16, 32, w - 44, w - 28]) {
      // Upper arched window
      rrect(ctx, x - 1, 36, 13, 17, 4.5, "#fff7e6");
      drawGlassWindow(ctx, x, 37.5, 11, 14, "#e0f2fe", "#1e3a5f", "#7f1d1d");
      // Lower warm-lit library window
      rrect(ctx, x - 1, 61, 13, 17, 2, "#fff7e6");
      drawGlassWindow(ctx, x, 62.5, 11, 14, "#fde68a", "#92400e", "#7f1d1d");
    }

    // Grand 4-column marble portico & carved lintel
    rrect(ctx, w / 2 - 26, h - 38, 52, 34, 1.8, "#f8f4ed");
    strokeRRect(ctx, w / 2 - 26, h - 38, 52, 34, 1.8, "#7f1d1d", 0.75);
    // Architrave
    rrect(ctx, w / 2 - 28, h - 41, 56, 5.2, 1.2, "#7f1d1d");
    // 4 fluted limestone columns
    [w / 2 - 24, w / 2 - 17, w / 2 + 13, w / 2 + 20].forEach((cx) => {
      rrect(ctx, cx, h - 35.5, 4, 30, 0.8, "#e7e5e4");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx + 0.7, h - 34, 1.0, 27);
      rrect(ctx, cx - 0.6, h - 36, 5.2, 1.8, 0.4, "#d6d3d1");
    });
    // Walnut-and-glass double arched entry doors
    rrect(ctx, w / 2 - 11.5, h - 29, 23, 24, 3, "#450a0a");
    drawGlassWindow(ctx, w / 2 - 9.2, h - 26, 8.2, 19.5, "#fde68a", "#92400e", "#2e0606");
    drawGlassWindow(ctx, w / 2 + 1.0, h - 26, 8.2, 19.5, "#fde68a", "#92400e", "#2e0606");
    // 3 grand limestone entrance steps
    rrect(ctx, w / 2 - 27, h - 6.5, 54, 2.2, 0.5, "#e7e5e4");
    rrect(ctx, w / 2 - 29, h - 4.4, 58, 2.4, 0.6, "#d6d3d1");
    // Flanking neatly trimmed campus hedge planters
    ctx.fillStyle = "#15803d";
    ctx.beginPath(); ctx.arc(14, h - 10, 4.2, 0, Math.PI * 2); ctx.arc(w - 14, h - 10, 4.2, 0, Math.PI * 2); ctx.fill();
    rrect(ctx, 10.5, h - 7, 7, 3.8, 0.6, "#78350f");
    rrect(ctx, w - 17.5, h - 7, 7, 3.8, 0.6, "#78350f");

    register(scene, "bldg_lnmiit", c);
  }

  // 6. ABOUT ME — Sunlit Architectural Cedar & Limestone Loft Studio (ZERO TEXT ON BUILDING!)
  {
    const w = 132;
    const h = 88;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 8, 10, w - 10, h - 10, 8, 0.22);
    shadowEllipse(ctx, w / 2 + 3, h - 3, w * 0.5, 6.5, 0.28);

    // Warm pitched slate roof overhang with skylight glazing band
    rrect(ctx, 2, 5, w - 4, 22, 4, "#334155");
    strokeRRect(ctx, 2, 5, w - 4, 22, 4, "#0f172a", 0.95);
    rrect(ctx, 18, 9, w - 36, 9, 2, "#7dd3fc");
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(22, 10, 18, 7);
    ctx.fillRect(62, 10, 26, 7);
    // Warm cedar fascia band (no text anywhere!)
    rrect(ctx, 4, 23, w - 8, 4.2, 1, "#b45309");

    // Warm cream limestone wall + vertical cedar accent slats on flanks
    const wall = ctx.createLinearGradient(0, 26, 0, h);
    wall.addColorStop(0, "#fffbf2");
    wall.addColorStop(1, "#e7dccb");
    rrect(ctx, 6, 26, w - 12, h - 30, 3, wall);
    strokeRRect(ctx, 6, 26, w - 12, h - 30, 3, "#78716c", 0.95);
    // Warm vertical timber slat accents framing center entrance
    for (let sx = 41; sx <= 47; sx += 3) rrect(ctx, sx, 28, 1.6, h - 34, 0.4, "#9a5425");
    for (let sx = 84; sx <= 90; sx += 3) rrect(ctx, sx, 28, 1.6, h - 34, 0.4, "#9a5425");

    // Tall sunlit studio windows showing cozy pendant light + bookshelf hint inside
    for (const x of [13, w - 36]) {
      rrect(ctx, x - 2, 34, 25, 36, 2, "#78350f");
      drawGlassWindow(ctx, x, 36, 21, 32, "#fef3c7", "#38bdf8", "#451a03");
      // Tiny glowing warm pendant & sill planter
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(x + 10.5, 42, 2.2, 0, Math.PI * 2); ctx.fill();
      rrect(ctx, x - 1, 68, 23, 5, 1, "#57534e");
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.arc(x + 5, 67, 2.5, 0, Math.PI * 2); ctx.arc(x + 11, 66.5, 2.8, 0, Math.PI * 2); ctx.arc(x + 17, 67, 2.4, 0, Math.PI * 2); ctx.fill();
    }

    // Minimalist brass geometric compass-sun medallion above door (zero letters!)
    ctx.fillStyle = "#d97706";
    ctx.beginPath(); ctx.arc(w / 2, 38, 7.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath(); ctx.arc(w / 2, 38, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(w / 2, 38, 2.0, 0, Math.PI * 2); ctx.fill();

    // Warm oak arched/framed entrance double doors with brass handles
    rrect(ctx, w / 2 - 17, h - 30, 34, 26, 3, "#5c2d0c");
    drawGlassWindow(ctx, w / 2 - 13, h - 26, 11, 21, "#fef3c7", "#d97706", "#3b1c0a");
    drawGlassWindow(ctx, w / 2 + 2, h - 26, 11, 21, "#fef3c7", "#d97706", "#3b1c0a");
    rrect(ctx, w / 2 - 22, h - 32, 44, 4, 1.5, "#334155");
    rrect(ctx, w / 2 - 20, h - 5, 40, 2.5, 0.8, "#d6d3d1");

    register(scene, "bldg_about", c);
  }

  // 7. HOBBIES — Vibrant Sports, Music & Culture Lounge Loft (144×92)
  {
    const w = 144;
    const h = 92;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 8, 10, w - 10, h - 10, 8, 0.22);
    shadowEllipse(ctx, w / 2 + 3, h - 3, w * 0.5, 7, 0.28);

    // Warm sunlit terracotta stucco & dark-teal roofline with Edison string bulbs!
    const wall = ctx.createLinearGradient(0, 28, 0, h);
    wall.addColorStop(0, "#fff7ed");
    wall.addColorStop(1, "#f2b88b");
    rrect(ctx, 6, 28, w - 12, h - 32, 3, wall);
    strokeRRect(ctx, 6, 28, w - 12, h - 32, 3, "#7c2d12", 1);

    // Rooftop sign band framed in warm teak & teal
    rrect(ctx, 3, 6, w - 6, 24, 4, "#115e59");
    strokeRRect(ctx, 3, 6, w - 6, 24, 4, "#042f2e", 0.95);
    rrect(ctx, 11, 9.5, w - 22, 16.5, 3, "#134e4a");
    strokeRRect(ctx, 11, 9.5, w - 22, 16.5, 3, "#fbbf24", 1.1);
    // Tiny string bulbs across the awning edge
    for (let bx = 14; bx <= w - 14; bx += 14) {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(bx, 31, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 10.5px monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("HOBBIES LOUNGE", w / 2, 18);

    // Striped terracotta & cream awning
    for (let x = 6, i = 0; x < w - 6; x += 8, i++) {
      rrect(ctx, x, 29, 8, 6.5, 0, i % 2 ? "#fff7ed" : "#ea580c");
    }

    // Left arched showcase: Spinning vinyl record + cricket bat & red ball
    rrect(ctx, 12, 39, 36, 33, 3, "#431407");
    rrect(ctx, 14, 41, 32, 29, 1.8, "#312e81");
    ctx.fillStyle = "#09090b";
    ctx.beginPath(); ctx.arc(24, 53, 8.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath(); ctx.arc(24, 53, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(38, 54); ctx.rotate(0.28);
    rrect(ctx, -1, -10, 2, 10, 1, "#0f172a");
    rrect(ctx, -2.6, -1, 5.2, 13, 1, "#fbbf24"); ctx.restore();
    ctx.fillStyle = "#dc2626";
    ctx.beginPath(); ctx.arc(32, 65, 2.2, 0, Math.PI * 2); ctx.fill();

    // Right arched showcase: Snow-capped mountain peaks + glowing PlayStation blue icon
    rrect(ctx, w - 48, 39, 36, 33, 3, "#431407");
    rrect(ctx, w - 46, 41, 32, 29, 1.8, "#0369a1");
    ctx.fillStyle = "#334155";
    ctx.beginPath(); ctx.moveTo(w - 46, 68); ctx.lineTo(w - 34, 47); ctx.lineTo(w - 22, 68); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath(); ctx.moveTo(w - 34, 47); ctx.lineTo(w - 38.5, 55); ctx.lineTo(w - 29.5, 55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.arc(w - 21, 59, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath(); ctx.arc(w - 21, 47, 2.3, 0, Math.PI * 2); ctx.fill();

    // Cozy warm oak double entrance doors
    rrect(ctx, w / 2 - 20, h - 30, 40, 26, 3, "#451a03");
    drawGlassWindow(ctx, w / 2 - 16, h - 26, 14, 21, "#fde68a", "#d97706", "#2b1204");
    drawGlassWindow(ctx, w / 2 + 2, h - 26, 14, 21, "#fde68a", "#d97706", "#2b1204");
    rrect(ctx, w / 2 - 23, h - 32, 46, 4, 2, "#0f766e");

    register(scene, "bldg_resourceplan", c);
  }

  // 8. CONTACT CAFE — Boutique Third-Wave Artisan Coffeehouse (144×82)
  {
    const w = 144;
    const h = 82;
    const [c, ctx] = makeCanvas(w, h);
    castShadow(ctx, 8, 10, w - 10, h - 10, 8, 0.24);
    shadowEllipse(ctx, w / 2 + 3, h - 3, w * 0.52, 7.5, 0.3);

    // Warm sunlit honey-plaster facade + deep emerald architectural pilasters + vertical cedar base
    const wall = ctx.createLinearGradient(0, 22, 0, h);
    wall.addColorStop(0, "#fffaf0");
    wall.addColorStop(0.65, "#f3e3cc");
    wall.addColorStop(1, "#dfc29b");
    rrect(ctx, 6, 22, w - 12, h - 26, 3, wall);
    strokeRRect(ctx, 6, 22, w - 12, h - 26, 3, "#14532d", 0.95);
    // Slatted cedar wood wainscoting along lower facade
    rrect(ctx, 6, 59, w - 12, 19, 1, "#7c421d");
    ctx.fillStyle = "rgba(255,245,220,0.14)";
    for (let sx = 9.5; sx < w - 9; sx += 3.6) ctx.fillRect(sx, 60.5, 1.3, 16);
    // Deep forest-green framing corner pilasters
    rrect(ctx, 6, 23, 5, h - 27, 1, "#064e3b");
    rrect(ctx, w - 11, 23, 5, h - 27, 1, "#064e3b");

    // Rich dark-emerald crown cornice + backlit brass-trimmed sign fascia
    rrect(ctx, 2.5, 3, w - 5, 22, 4, "#022c22");
    strokeRRect(ctx, 2.5, 3, w - 5, 22, 4, "#0f172a", 0.9);
    rrect(ctx, 7, 6.5, w - 14, 15, 2.5, "#065f46");
    strokeRRect(ctx, 7, 6.5, w - 14, 15, 2.5, "#fbbf24", 1.15);
    // Subtle warm backlit glow strip beneath cornice
    ctx.fillStyle = "rgba(254,240,138,0.45)";
    ctx.fillRect(10, 21.5, w - 20, 1.2);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 9.8px monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("CONTACT CAFÉ", w / 2 + 6, 14.2);
    // Steaming porcelain coffee cup emblem (left of title)
    rrect(ctx, 13, 11.4, 8.6, 6.2, 1.6, "#fef3c7");
    strokeRRect(ctx, 20.6, 12.6, 2.8, 3.6, 1.1, "#fef3c7", 0.9);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(15.2, 8.4, 1.1, 2.3);
    ctx.fillRect(18.0, 7.8, 1.1, 2.9);

    // Sculptural scalloped emerald & ivory striped canvas awning + soft overhang shadow
    for (let x = 6, i = 0; x < w - 6; x += 6, i++) {
      rrect(ctx, x, 24, 6, 8, 0, i % 2 ? "#fffbeb" : "#047857");
      ctx.fillStyle = i % 2 ? "#f5f5f4" : "#065f46";
      ctx.beginPath(); ctx.arc(x + 3, 32, 3, 0, Math.PI); ctx.fill();
    }
    ctx.fillStyle = "rgba(15,23,42,0.22)";
    ctx.fillRect(6, 33.5, w - 12, 3.2);

    // Panoramic warm-lit bow windows: Edison pendants, latte cup, espresso bar & glass pastry dome!
    drawGlassWindow(ctx, 13, 38, 35, 23, "#fef3c7", "#78350f", "#064e3b");
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath(); ctx.arc(24, 42.5, 2.0, 0, Math.PI * 2); ctx.arc(37, 42.5, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(254,240,138,0.25)";
    ctx.fillRect(16, 40, 29, 17);
    rrect(ctx, 21, 50.5, 9.5, 6.2, 1.8, "#fff7ed");
    strokeRRect(ctx, 29.5, 51.6, 3.4, 3.6, 1.1, "#fff7ed", 0.9);
    // Tiny potted window herb
    ctx.fillStyle = "#16a34a"; ctx.beginPath(); ctx.arc(41, 54, 2.8, 0, Math.PI * 2); ctx.fill();

    drawGlassWindow(ctx, w - 48, 38, 35, 23, "#fef3c7", "#78350f", "#064e3b");
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath(); ctx.arc(w - 36, 42.5, 2.0, 0, Math.PI * 2); ctx.arc(w - 23, 42.5, 2.0, 0, Math.PI * 2); ctx.fill();
    // Stainless espresso machine & glass pastry dome silhouette inside right window!
    rrect(ctx, w - 44, 50.5, 13, 8, 1, "#334155");
    rrect(ctx, w - 42, 52, 9, 2.5, 0.4, "#cbd5e1");
    rrect(ctx, w - 27, 52, 10, 6.2, 1.8, "rgba(186,230,253,0.7)");
    rrect(ctx, w - 24, 54.8, 4, 2.4, 0.6, "#d97706");

    // Forest-green double doors with brass handle & glowing warm entry lantern sconces
    rrect(ctx, w / 2 - 18, 36.5, 36, 39.5, 3, "#064e3b");
    drawGlassWindow(ctx, w / 2 - 14, 39.5, 13, 33, "#fde68a", "#15803d", "#022c22");
    drawGlassWindow(ctx, w / 2 + 1, 39.5, 13, 33, "#fde68a", "#15803d", "#022c22");
    rrect(ctx, w / 2 - 1.3, 56, 2.6, 5.5, 1, "#fbbf24");
    [w / 2 - 21.5, w / 2 + 19.5].forEach((lx) => {
      rrect(ctx, lx, 44, 2.8, 4.2, 0.8, "#1e293b");
      ctx.fillStyle = "#fde047"; ctx.fillRect(lx + 0.6, 44.8, 1.6, 2.4);
    });

    // Charming curb details: chalkboard A-frame menu sign + potted olive tree + brass mini railing
    rrect(ctx, 13, 64, 10, 13, 1.2, "#0f172a");
    strokeRRect(ctx, 13, 64, 10, 13, 1.2, "#d97706", 0.9);
    ctx.fillStyle = "#fef3c7"; ctx.fillRect(15, 67, 6, 1.1); ctx.fillRect(15, 70, 4.5, 1.1); ctx.fillRect(15, 73, 5, 1.0);
    // Tiny terracotta potted olive tree right
    rrect(ctx, w - 21, 71, 7, 6.2, 1.0, "#c2410c");
    ctx.fillStyle = "#451a03"; ctx.fillRect(w - 18.2, 66, 1.4, 5.5);
    ctx.fillStyle = "#15803d";
    ctx.beginPath(); ctx.arc(w - 17.5, 64, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath(); ctx.arc(w - 19, 62.5, 2.2, 0, Math.PI * 2); ctx.fill();

    register(scene, "bldg_contact", c);
  }
}

function generatePropTextures(scene: Phaser.Scene) {
  // Lush Stylized Indie Park Tree with crisp silhouette outline & golden-hour sunlight (34×40 logical)
  {
    const [c, ctx] = makeCanvas(34, 40);
    // Angled directional sun shadow toward bottom-right
    shadowEllipse(ctx, 20.5, 34.5, 12.5, 4.8, 0.28);
    // Flared textured bark trunk
    const trunk = ctx.createLinearGradient(13, 20, 20, 35);
    trunk.addColorStop(0, "#7c4722");
    trunk.addColorStop(0.55, "#5c3014");
    trunk.addColorStop(1, "#3d1e0c");
    ctx.fillStyle = trunk;
    ctx.beginPath();
    ctx.moveTo(14.5, 19);
    ctx.lineTo(19.5, 19);
    ctx.quadraticCurveTo(20, 30, 22, 34.5);
    ctx.lineTo(12, 34.5);
    ctx.quadraticCurveTo(14, 30, 14.5, 19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2b160a";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // Sunlit bark ridge highlight
    ctx.fillStyle = "rgba(255,220,175,0.22)";
    ctx.fillRect(15, 21, 1.2, 11);

    // Outer dark silhouette halo for unmistakable indie figure-ground separation
    ctx.fillStyle = "#112e1b";
    [
      [11, 18, 8.8],
      [23, 18, 8.8],
      [17, 13.5, 10.8],
      [11, 13.5, 7.2],
      [23, 13, 7.2],
      [17, 9.5, 9],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    // Rich layered emerald-to-sunlit-chartreuse canopy clusters
    const clusters: [number, number, number, string][] = [
      [11, 17.5, 7.8, "#164e2e"],
      [22.5, 17.5, 7.8, "#134227"],
      [17, 13.5, 9.6, "#1b6e3c"],
      [10.8, 13.5, 6.2, "#248647"],
      [22.6, 12.8, 6.0, "#1c6b39"],
      [16.2, 9.8, 8.0, "#31a04d"],
      [12.8, 8.2, 5.2, "#65c45e"],
      [18.2, 7.8, 3.8, "#9ee07a"],
      [10.5, 10.8, 2.8, "#86d66d"],
    ];
    clusters.forEach(([x, y, r, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    register(scene, "prop_tree", c);
  }

  // Sculpted Hedge Bush with dark rim & subtle berry/blossom specks
  {
    const [c, ctx] = makeCanvas(18, 15);
    shadowEllipse(ctx, 10.5, 13, 7.8, 2.4, 0.28);
    ctx.fillStyle = "#112e1b";
    ctx.beginPath();
    ctx.arc(6, 9, 5.4, 0, Math.PI * 2);
    ctx.arc(12, 9, 5.4, 0, Math.PI * 2);
    ctx.arc(9, 6.8, 6.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#186437";
    ctx.beginPath();
    ctx.arc(6.2, 9, 4.4, 0, Math.PI * 2);
    ctx.arc(11.8, 9, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b9448";
    ctx.beginPath(); ctx.arc(9, 6.8, 5.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6cc863";
    ctx.beginPath(); ctx.arc(7.4, 5.2, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fda4af";
    ctx.beginPath(); ctx.arc(11.2, 7.2, 0.9, 0, Math.PI * 2); ctx.arc(6.5, 8.2, 0.8, 0, Math.PI * 2); ctx.fill();
    register(scene, "prop_bush", c);
  }

  // Terracotta / Teak Flower Planter with trailing vines
  {
    const [c, ctx] = makeCanvas(18, 16);
    shadowEllipse(ctx, 10.2, 14, 7.8, 2.1, 0.26);
    rrect(ctx, 1.8, 6.8, 14.4, 7.2, 1.8, "#7c3f18");
    strokeRRect(ctx, 1.8, 6.8, 14.4, 7.2, 1.8, "#3b1c0a", 0.85);
    ctx.fillStyle = "#b46d3a";
    ctx.fillRect(2.4, 7.4, 13.2, 1.6);
    // Foliage bed
    ctx.fillStyle = "#14532d";
    rrect(ctx, 2, 4, 14, 5.6, 2.4, "#14532d");
    rrect(ctx, 2.4, 3.8, 12.2, 4.4, 2, "#228c45");
    rrect(ctx, 3.5, 3.2, 7, 2.5, 1.2, "#65c45e");
    // Trailing vine leaf
    ctx.fillStyle = "#166534";
    ctx.beginPath(); ctx.arc(4.2, 9.6, 1.5, 0, Math.PI * 2); ctx.arc(13.2, 9.2, 1.4, 0, Math.PI * 2); ctx.fill();
    ([
      [5.5, 5.8, "#fb7185"],
      [9.8, 4.8, "#fde047"],
      [12.6, 6.6, "#38bdf8"],
      [7.8, 7.2, "#fef9c3"],
    ] as const).forEach(([x, y, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, 1.75, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(x - 0.3, y - 0.3, 0.55, 0, Math.PI * 2); ctx.fill();
    });
    register(scene, "prop_flower", c);
  }

  // Ornate Vintage-Modern Bronze Streetlamp with warm glass cage
  {
    const [c, ctx] = makeCanvas(14, 28);
    shadowEllipse(ctx, 8.5, 25.5, 4.5, 1.8, 0.28);
    rrect(ctx, 4.2, 22.5, 5.6, 3.2, 1.2, "#1e293b");
    strokeRRect(ctx, 4.2, 22.5, 5.6, 3.2, 1.2, "#020617", 0.7);
    rrect(ctx, 5.8, 5, 2.4, 18.5, 0.9, "#334155");
    ctx.fillStyle = "#64748b";
    ctx.fillRect(6.1, 6, 0.7, 16);
    // Warm curved arm + lantern cage
    rrect(ctx, 2.5, 3, 9.2, 3.6, 1.6, "#0f172a");
    const lampGlass = ctx.createRadialGradient(7.2, 5.8, 0.4, 7.2, 5.8, 4);
    lampGlass.addColorStop(0, "#ffffff");
    lampGlass.addColorStop(0.55, "#fde047");
    lampGlass.addColorStop(1, "#f59e0b");
    rrect(ctx, 4.2, 4.4, 6.2, 3.1, 1.2, lampGlass);
    register(scene, "prop_lamp", c);
  }

  // Traffic Light (3 frames)
  for (let f = 0; f < 3; f++) {
    const [c, ctx] = makeCanvas(12, 26);
    shadowEllipse(ctx, 6, 23, 4, 1.4, 0.22);
    rrect(ctx, 5, 12, 2, 11, 0.8, "#475569");
    rrect(ctx, 2.5, 2, 7, 12, 2, "#0f172a");
    ctx.fillStyle = f === 0 ? "#ef4444" : "#450a0a";
    ctx.beginPath();
    ctx.arc(6, 4.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f === 1 ? "#facc15" : "#422006";
    ctx.beginPath();
    ctx.arc(6, 8, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f === 2 ? "#22c55e" : "#052e16";
    ctx.beginPath();
    ctx.arc(6, 11.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    register(scene, `prop_traffic_${f}`, c);
  }

  // Patio Umbrella
  {
    const [c, ctx] = makeCanvas(22, 24);
    shadowEllipse(ctx, 11, 21, 7.5, 2.6, 0.22);
    rrect(ctx, 10, 10, 2, 11, 0.8, "#475569");
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.ellipse(11, 17, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.ellipse(11, 7.5, 9.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.ellipse(11, 7.5, 4, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "prop_umbrella", c);
  }

  // Modern Oiled-Teak Park Bench with cast-iron frame
  {
    const [c, ctx] = makeCanvas(22, 14);
    shadowEllipse(ctx, 12.2, 12.2, 9.8, 2.1, 0.28);
    rrect(ctx, 2, 2.6, 18, 4.2, 1.1, "#85451b");
    strokeRRect(ctx, 2, 2.6, 18, 4.2, 1.1, "#3b1c0a", 0.75);
    ctx.fillStyle = "rgba(255,220,175,0.28)";
    ctx.fillRect(2.6, 3.2, 16.8, 0.9);
    ctx.fillStyle = "#3b1c0a";
    ctx.fillRect(2.4, 4.9, 17.2, 0.6);
    rrect(ctx, 1.8, 7.2, 18.4, 2.8, 1, "#a85c27");
    strokeRRect(ctx, 1.8, 7.2, 18.4, 2.8, 1, "#3b1c0a", 0.75);
    rrect(ctx, 3.4, 8.8, 2.1, 4.2, 0.6, "#1e293b");
    rrect(ctx, 16.5, 8.8, 2.1, 4.2, 0.6, "#1e293b");
    register(scene, "prop_bench", c);
  }

  // Parked Bicycles (3 colors!)
  ([
    ["prop_bike_red", "#ef4444"],
    ["prop_bike_blue", "#0ea5e9"],
    ["prop_bike_mint", "#10b981"],
  ] as const).forEach(([key, frameCol]) => {
    const [c, ctx] = makeCanvas(20, 14);
    shadowEllipse(ctx, 10, 11.5, 8.5, 1.8, 0.22);
    // Wheels
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(4.5, 9, 3.2, 0, Math.PI * 2);
    ctx.arc(15.5, 9, 3.2, 0, Math.PI * 2);
    ctx.stroke();
    // Spokes
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(4.5, 5.8);
    ctx.lineTo(4.5, 12.2);
    ctx.moveTo(15.5, 5.8);
    ctx.lineTo(15.5, 12.2);
    ctx.stroke();
    // Frame
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(4.5, 9);
    ctx.lineTo(9, 4.8);
    ctx.lineTo(14, 4.8);
    ctx.lineTo(15.5, 9);
    ctx.moveTo(9, 4.8);
    ctx.lineTo(10, 9);
    ctx.lineTo(4.5, 9);
    ctx.stroke();
    // Handlebar & saddle
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(13, 3.5);
    ctx.lineTo(15.2, 3.8);
    ctx.moveTo(7.4, 4.2);
    ctx.lineTo(10.2, 4.2);
    ctx.stroke();
    register(scene, key, c);
  });

  // Outdoor Server Cabinet
  {
    const [c, ctx] = makeCanvas(16, 22);
    shadowEllipse(ctx, 8, 20, 6.5, 2, 0.25);
    rrect(ctx, 2, 2, 12, 18, 2, "#0f172a");
    strokeRRect(ctx, 2.5, 2.5, 11, 17, 2, "#334155", 1);
    for (let y = 5; y <= 14; y += 4.5) {
      rrect(ctx, 3.8, y, 8.4, 3, 0.6, "#1e293b");
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(5.6, y + 1.5, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    register(scene, "prop_server", c);
  }

  // Wrought-iron plaza fence on crisp architectural concrete base (16×16 logical)
  {
    const [c, ctx] = makeCanvas(16, 16);
    shadowEllipse(ctx, 8, 14.5, 8, 1.4, 0.22);
    rrect(ctx, 0, 11, 16, 4, 0.5, "#64748b");
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 10.6, 16, 1.2);
    // Wrought-iron rails & pickets
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 4.5, 16, 1.2);
    ctx.fillRect(0, 9.2, 16, 1.2);
    for (let x = 2; x <= 14; x += 3) {
      ctx.fillStyle = "#334155";
      ctx.fillRect(x, 3, 1.2, 8);
      ctx.beginPath();
      ctx.moveTo(x + 0.6, 1.4);
      ctx.lineTo(x + 1.8, 3.2);
      ctx.lineTo(x - 0.6, 3.2);
      ctx.closePath();
      ctx.fill();
    }
    register(scene, "prop_fence_h", c);
  }

  // Carved concrete plaza gate pillar with brass finial
  {
    const [c, ctx] = makeCanvas(16, 22);
    shadowEllipse(ctx, 8, 19.5, 6.2, 1.8, 0.25);
    rrect(ctx, 3, 5, 10, 14, 1.4, "#94a3b8");
    rrect(ctx, 3.6, 6, 8.8, 12, 1, "#e2e8f0");
    rrect(ctx, 1.8, 3.2, 12.4, 3, 1, "#64748b");
    rrect(ctx, 2.2, 2.4, 11.6, 1.4, 0.6, "#f8fafc");
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(8, 1.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "prop_fence_pillar", c);
  }

  // Fancy Architectural Concrete Park Balustrade Fence (horizontal, 16×16 logical)
  {
    const [c, ctx] = makeCanvas(16, 16);
    shadowEllipse(ctx, 8, 14.5, 8, 1.4, 0.22);
    // Low beveled plinth base
    rrect(ctx, 0, 10.6, 16, 4.2, 0.4, "#64748b");
    strokeRRect(ctx, 0, 10.6, 16, 4.2, 0.4, "#1e293b", 0.55);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, 10.8, 16, 1.2);
    // Sculpted concrete balusters
    [2, 6, 10, 13.5].forEach((bx) => {
      rrect(ctx, bx, 5.2, 2, 5.8, 0.6, "#e2e8f0");
      strokeRRect(ctx, bx, 5.2, 2, 5.8, 0.6, "#334155", 0.45);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(bx + 1.1, 5.8, 0.6, 4.8);
    });
    // Top cap rail with sunlit lip
    rrect(ctx, 0, 3.6, 16, 2.4, 0.5, "#94a3b8");
    strokeRRect(ctx, 0, 3.6, 16, 2.4, 0.5, "#1e293b", 0.55);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 3.8, 16, 0.9);
    register(scene, "prop_concrete_fence_h", c);
  }

  // Fancy Architectural Concrete Park Balustrade Fence (vertical, 16×16 logical)
  {
    const [c, ctx] = makeCanvas(16, 16);
    shadowEllipse(ctx, 8.5, 8, 3.2, 8, 0.2);
    rrect(ctx, 5.5, 0, 5, 16, 0.5, "#64748b");
    strokeRRect(ctx, 5.5, 0, 5, 16, 0.5, "#1e293b", 0.55);
    rrect(ctx, 6.2, 0, 3.6, 16, 0.4, "#cbd5e1");
    [2, 7, 12].forEach((by) => {
      rrect(ctx, 6.6, by, 2.8, 2.2, 0.5, "#f1f5f9");
      ctx.fillStyle = "#475569";
      ctx.fillRect(6.6, by + 2.2, 2.8, 0.7);
    });
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(6.4, 0, 0.9, 16);
    register(scene, "prop_concrete_fence_v", c);
  }

  // Sleek Fancy Concrete Corner / Gate Pillar (no clunky brass ball — modern recessed cap!)
  {
    const [c, ctx] = makeCanvas(16, 20);
    shadowEllipse(ctx, 8.5, 17.8, 6.2, 1.8, 0.26);
    rrect(ctx, 3, 4.5, 10, 13, 1.1, "#64748b");
    strokeRRect(ctx, 3, 4.5, 10, 13, 1.1, "#1e293b", 0.65);
    rrect(ctx, 4.2, 6, 7.6, 10, 0.8, "#cbd5e1");
    rrect(ctx, 4.6, 6.4, 3.4, 9.2, 0.5, "#e2e8f0");
    // Recessed stepped cap
    rrect(ctx, 1.8, 2.5, 12.4, 2.8, 0.7, "#94a3b8");
    strokeRRect(ctx, 1.8, 2.5, 12.4, 2.8, 0.7, "#1e293b", 0.6);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(2.2, 2.8, 11.6, 0.9);
    // Tiny warm recessed bollard light slot
    rrect(ctx, 6.4, 8.8, 3.2, 1.6, 0.5, "#fef08a");
    register(scene, "prop_concrete_pillar", c);
  }

  // Cozy Market / Chai Street Stalls (scalloped awnings + cast underside shadow + warm bulbs!)
  ([
    ["prop_stall_amber", "#b45309", "#fef3c7"],
    ["prop_stall_blue", "#0369a1", "#e0f2fe"],
  ] as const).forEach(([key, stripeA, stripeB]) => {
    const [c, ctx] = makeCanvas(28, 26);
    shadowEllipse(ctx, 15.5, 23.2, 12.8, 2.8, 0.3);
    // Wooden counter & dark outline
    rrect(ctx, 2.8, 13, 22.4, 10, 1.5, "#6b310c");
    strokeRRect(ctx, 2.8, 13, 22.4, 10, 1.5, "#2b1204", 0.85);
    rrect(ctx, 2.2, 11.8, 23.6, 2.5, 0.8, "#c2783d");
    strokeRRect(ctx, 2.2, 11.8, 23.6, 2.5, 0.8, "#3b1c0a", 0.6);
    // Vertical timber posts
    rrect(ctx, 4.3, 9.5, 1.9, 11.5, 0.5, "#3b1c0a");
    rrect(ctx, 21.8, 9.5, 1.9, 11.5, 0.5, "#3b1c0a");
    // Tiny goods baskets on counter
    ctx.fillStyle = "#e11d48";
    ctx.beginPath(); ctx.arc(8.2, 10.7, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.arc(12, 10.7, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.arc(15.8, 10.7, 1.6, 0, Math.PI * 2); ctx.fill();
    rrect(ctx, 18.8, 9, 3.2, 2.8, 0.6, "#f8fafc");
    // Underside shadow from awning
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.fillRect(3.2, 9.6, 21.6, 1.6);
    // Striped fabric canopy with scalloped bottom edge
    for (let x = 2; x < 26; x += 4) {
      rrect(ctx, x, 2.8, 2, 7.2, 0.3, stripeA);
      ctx.beginPath(); ctx.arc(x + 1, 9.9, 1.1, 0, Math.PI); ctx.fillStyle = stripeA; ctx.fill();
      rrect(ctx, x + 2, 2.8, 2, 7.2, 0.3, stripeB);
      ctx.beginPath(); ctx.arc(x + 3, 9.9, 1.1, 0, Math.PI); ctx.fillStyle = stripeB; ctx.fill();
    }
    rrect(ctx, 1.5, 1.8, 25, 2.3, 1, stripeA);
    strokeRRect(ctx, 1.5, 1.8, 25, 2.3, 1, "#1e1b18", 0.7);
    // Warm string light dots under canopy
    ctx.fillStyle = "#fef08a";
    [6.5, 11.5, 16.5, 21.5].forEach((bx) => {
      ctx.beginPath(); ctx.arc(bx, 10.6, 0.75, 0, Math.PI * 2); ctx.fill();
    });
    register(scene, key, c);
  });

  // Wooden Community Notice Board with pinned flyers
  {
    const [c, ctx] = makeCanvas(24, 24);
    shadowEllipse(ctx, 12, 22, 9, 1.8, 0.22);
    rrect(ctx, 4, 14, 2.2, 8, 0.6, "#5c3014");
    rrect(ctx, 17.8, 14, 2.2, 8, 0.6, "#5c3014");
    rrect(ctx, 2, 4, 20, 12, 1.6, "#78350f");
    rrect(ctx, 3.5, 5.5, 17, 9, 0.8, "#d4a373");
    // Colorful pinned papers
    rrect(ctx, 5, 6.8, 4.5, 5.5, 0.4, "#fef9c3");
    rrect(ctx, 10.6, 6.5, 4.2, 3.8, 0.4, "#e0f2fe");
    rrect(ctx, 15.6, 7.2, 3.6, 5.2, 0.4, "#fce7f3");
    rrect(ctx, 10.5, 11.2, 4.2, 2.6, 0.4, "#dcfce7");
    register(scene, "prop_noticeboard", c);
  }

  // Charming Blue Vintage Postbox
  {
    const [c, ctx] = makeCanvas(14, 22);
    shadowEllipse(ctx, 7, 19.5, 5, 1.6, 0.25);
    rrect(ctx, 3.5, 6, 7, 13.5, 1.5, "#1d4ed8");
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(7, 6.5, 3.8, Math.PI, 0);
    ctx.fill();
    rrect(ctx, 4.8, 9.2, 4.4, 1.4, 0.5, "#0f172a"); // mail slot
    rrect(ctx, 5, 12.2, 4, 2.4, 0.4, "#dbeafe");
    register(scene, "prop_postbox", c);
  }

  // Wooden Birdhouse on Post
  {
    const [c, ctx] = makeCanvas(16, 24);
    shadowEllipse(ctx, 8, 22, 4.5, 1.4, 0.22);
    rrect(ctx, 7, 12, 2, 10, 0.6, "#78350f");
    rrect(ctx, 3.5, 6.5, 9, 6.8, 1, "#d9a066");
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(14, 7.2);
    ctx.lineTo(2, 7.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(8, 9.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "prop_birdhouse", c);
  }

  // Cute Parked Mint Scooter / Vespa
  {
    const [c, ctx] = makeCanvas(22, 16);
    shadowEllipse(ctx, 11, 13.5, 8.5, 1.8, 0.24);
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(5.5, 11.2, 2.6, 0, Math.PI * 2);
    ctx.arc(16.5, 11.2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    rrect(ctx, 3, 6.5, 10, 4.5, 2.2, "#14b8a6");
    rrect(ctx, 12.5, 4, 3.2, 6.8, 1.2, "#2dd4bf");
    rrect(ctx, 4.5, 5.2, 6.5, 1.8, 0.8, "#78350f"); // leather seat
    rrect(ctx, 12.8, 3, 4.5, 1.6, 0.7, "#0f172a"); // handlebars
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(16.6, 4.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "prop_scooter", c);
  }

  // Authentic 16-bit Pixel Wooden Rowboat (for coastal waterfront!)
  {
    const [c, ctx] = makePixelCanvas(30, 14);
    // Water ripple shadow beneath hull
    ctx.fillStyle = "#0e4369";
    ctx.fillRect(4, 10, 22, 2);
    ctx.fillStyle = "#9be2ff";
    ctx.fillRect(2, 10, 2, 1);
    ctx.fillRect(26, 10, 2, 1);
    // Crisp dark hull outline
    ctx.fillStyle = "#2b1204";
    ctx.fillRect(3, 5, 24, 5);
    ctx.fillRect(1, 6, 2, 3);
    ctx.fillRect(27, 6, 2, 3);
    ctx.fillRect(5, 10, 20, 1);
    // Warm shaded wooden hull planks
    ctx.fillStyle = "#8a4619";
    ctx.fillRect(4, 6, 22, 3);
    ctx.fillStyle = "#b86b32";
    ctx.fillRect(2, 6, 26, 2);
    ctx.fillStyle = "#d99b66";
    ctx.fillRect(5, 5, 20, 1);
    // Dark inner cockpit + plank benches
    ctx.fillStyle = "#4d230a";
    ctx.fillRect(6, 6, 18, 2);
    ctx.fillStyle = "#c9854a";
    ctx.fillRect(9, 6, 3, 2);
    ctx.fillRect(18, 6, 3, 2);
    // Tiny angled wooden oar
    ctx.fillStyle = "#eab68a";
    ctx.fillRect(14, 3, 1, 5);
    ctx.fillStyle = "#f5efe6";
    ctx.fillRect(13, 2, 2, 1);
    registerPixel(scene, "prop_boat", c);
  }

  // Authentic 16-bit Pixel Water Lily Pads with pink lotus blossom
  {
    const [c, ctx] = makePixelCanvas(16, 12);
    ctx.fillStyle = "#0f466e";
    ctx.fillRect(3, 7, 7, 3);
    ctx.fillRect(10, 5, 4, 2);
    // Main emerald pad with notch
    ctx.fillStyle = "#166534";
    ctx.fillRect(2, 5, 8, 4);
    ctx.fillRect(3, 4, 6, 1);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(3, 5, 6, 2);
    ctx.clearRect(8, 6, 2, 1); // classic lilypad notch
    // Smaller pad
    ctx.fillStyle = "#15803d";
    ctx.fillRect(10, 4, 4, 2);
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(11, 4, 2, 1);
    // Crisp 16-bit pink lotus pixel blossom
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(4, 3, 3, 2);
    ctx.fillStyle = "#fbcfe8";
    ctx.fillRect(5, 2, 1, 2);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(5, 4, 1, 1);
    registerPixel(scene, "prop_lilypad", c);
  }

  // Roadside Bike Rack
  {
    const [c, ctx] = makeCanvas(24, 12);
    rrect(ctx, 2, 8.5, 20, 2, 0.8, "#64748b");
    [5, 11, 17].forEach((x) => {
      strokeRRect(ctx, x, 3, 3, 6.5, 1.4, "#cbd5e1", 1.3);
    });
    register(scene, "prop_bikerack", c);
  }

  // Career/Wayfinding Billboard (42×24)
  {
    const [c, ctx] = makeCanvas(42, 24);
    shadowEllipse(ctx, 21, 22, 16, 2.2, 0.22);
    rrect(ctx, 9, 13, 2.2, 9, 0.6, "#475569");
    rrect(ctx, 30.8, 13, 2.2, 9, 0.6, "#475569");
    rrect(ctx, 1, 2, 40, 13, 2.2, "#0f172a");
    rrect(ctx, 2.2, 3.2, 37.6, 10.6, 1.6, "#1e293b");
    rrect(ctx, 2.2, 3.2, 37.6, 1.8, 0.8, "#38bdf8");
    register(scene, "prop_billboard", c);
  }

  // Soft Drifting Cloud Shadow
  {
    const [c, ctx] = makeCanvas(64, 32, 1);
    const g = ctx.createRadialGradient(32, 16, 4, 32, 16, 30);
    g.addColorStop(0, "rgba(15, 23, 42, 0.12)");
    g.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 32);
    register(scene, "fx_cloud_shadow", c);
  }

  // Diagonal Golden-Hour Sunbeam Shaft (additive warm light!)
  {
    const [c, ctx] = makeCanvas(140, 220, 1);
    const g = ctx.createLinearGradient(0, 0, 140, 220);
    g.addColorStop(0, "rgba(255, 236, 179, 0.22)");
    g.addColorStop(0.5, "rgba(255, 224, 145, 0.10)");
    g.addColorStop(1, "rgba(255, 224, 145, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(58, 0);
    ctx.lineTo(140, 220);
    ctx.lineTo(58, 220);
    ctx.closePath();
    ctx.fill();
    register(scene, "fx_sunbeam", c);
  }

  // Subtle Cinematic Edge Vignette (adds instant depth & polish!)
  {
    const [c, ctx] = makeCanvas(256, 160, 1);
    const g = ctx.createRadialGradient(128, 80, 48, 128, 80, 152);
    g.addColorStop(0, "rgba(10, 14, 28, 0)");
    g.addColorStop(0.7, "rgba(10, 14, 28, 0.12)");
    g.addColorStop(1, "rgba(8, 11, 24, 0.56)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 160);
    register(scene, "fx_vignette", c);
  }

  // Radial Light Glow
  {
    const [c, ctx] = makeCanvas(24, 24, 1);
    const grad = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
    grad.addColorStop(0, "rgba(255,255,255,0.92)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 24, 24);
    register(scene, "fx_glow", c);
  }

  // Quest Marker Badge
  {
    const [c, ctx] = makeCanvas(12, 16);
    rrect(ctx, 1, 0.5, 10, 12, 3, "#0f172a");
    rrect(ctx, 2, 1.5, 8, 10, 2.2, "#38bdf8");
    rrect(ctx, 5, 3, 2, 4.8, 0.8, "#0f172a");
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(6, 9.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    register(scene, "fx_marker", c);
  }
}

function generatePlayerSprites(scene: Phaser.Scene) {
  const dirs: ("down" | "up" | "left" | "right")[] = ["down", "up", "left", "right"];
  dirs.forEach((dir) => {
    for (let f = 0; f < 4; f++) {
      const [c, ctx] = makeCanvas(18, 26);
      const bob = f === 1 || f === 3 ? -0.85 : 0;
      const stepL = f === 1 ? -1.4 : f === 3 ? 1.4 : 0;
      const stepR = -stepL;
      const isSide = dir === "left" || dir === "right";

      // Mirror cleanly from canonical right-facing side profile for left
      if (dir === "left") {
        ctx.translate(18, 0);
        ctx.scale(-1, 1);
      }

      shadowEllipse(ctx, isSide ? 9.2 : 9.6, 23.2, isSide ? 5.6 : 6.6, 2.2, 0.34);

      if (isSide) {
        // ---- TRUE SIDE-PROFILE WALK CYCLE (natural horizontal stride & arm swing!) ----
        const stride = f === 1 ? 2.4 : f === 3 ? -2.4 : 0;
        const frontLift = f === 1 ? -1.0 : f === 3 ? 0 : 0;
        const backLift = f === 3 ? -1.0 : f === 1 ? 0 : 0;
        const armSwing = -stride * 0.72;

        // Subtle back arm swinging opposite front arm
        rrect(ctx, 7.8 - armSwing * 0.85, 11.4 + bob, 2.2, 5.2, 0.9, "#0b1120");
        strokeRRect(ctx, 7.8 - armSwing * 0.85, 11.4 + bob, 2.2, 5.2, 0.9, "#020617", 0.6);
        ctx.fillStyle = "#d99b6c";
        ctx.beginPath();
        ctx.arc(8.9 - armSwing * 0.85, 16.9 + bob, 1.0, 0, Math.PI * 2);
        ctx.fill();

        // Back leg (slightly darker for 3D depth)
        rrect(ctx, 7.4 - stride, 16.8 + backLift, 2.8, 5.4, 0.9, "#1c2736");
        strokeRRect(ctx, 7.4 - stride, 16.8 + backLift, 2.8, 5.4, 0.9, "#0f172a", 0.6);
        rrect(ctx, 7.2 - stride, 20.6 + backLift, 3.9, 2.3, 0.85, "#e7e5e4");
        strokeRRect(ctx, 7.2 - stride, 20.6 + backLift, 3.9, 2.3, 0.85, "#1e293b", 0.6);
        ctx.fillStyle = "#c96a50";
        ctx.fillRect(7.7 - stride, 21.7 + backLift, 2.9, 0.7);

        // Front leg striding opposite
        rrect(ctx, 7.4 + stride, 16.8 + frontLift, 2.9, 5.4, 0.9, "#273549");
        strokeRRect(ctx, 7.4 + stride, 16.8 + frontLift, 2.9, 5.4, 0.9, "#0f172a", 0.65);
        rrect(ctx, 7.2 + stride, 20.6 + frontLift, 4.1, 2.4, 0.85, "#faf8f5");
        strokeRRect(ctx, 7.2 + stride, 20.6 + frontLift, 4.1, 2.4, 0.85, "#1e293b", 0.65);
        ctx.fillStyle = "#e07a5f";
        ctx.fillRect(7.7 + stride, 21.7 + frontLift, 3.1, 0.75);

        // Compact leather backpack trailing behind the torso
        rrect(ctx, 3.2, 11.9 + bob, 3.2, 5.1, 1.1, "#9a5425");
        strokeRRect(ctx, 3.2, 11.9 + bob, 3.2, 5.1, 1.1, "#3b1c0a", 0.65);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(4.0, 13.0 + bob, 1.5, 0.7);

        // Tailored narrow side-profile bomber jacket (midnight-obsidian + golden-amber trim)
        const sideJacket = ctx.createLinearGradient(5.2, 10.6, 12.6, 18.6);
        sideJacket.addColorStop(0, "#273549");
        sideJacket.addColorStop(0.55, "#0f172a");
        sideJacket.addColorStop(1, "#020617");
        rrect(ctx, 5.3, 10.6 + bob, 7.4, 7.8, 2.4, sideJacket);
        strokeRRect(ctx, 5.3, 10.6 + bob, 7.4, 7.8, 2.4, "#020617", 0.95);
        // Cream tee & golden-amber edge facing forward
        rrect(ctx, 10.6, 11.2 + bob, 1.9, 6.2, 0.5, "#faf8f5");
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(5.8, 11.2 + bob, 6.2, 0.95);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(5.7, 17.3 + bob, 6.6, 0.85);
        ctx.fillRect(10.0, 11.2 + bob, 0.75, 6.2);

        // Foreground swinging arm opposing front leg
        rrect(ctx, 7.5 + armSwing, 11.5 + bob, 2.4, 5.4, 1.0, "#0f172a");
        strokeRRect(ctx, 7.5 + armSwing, 11.5 + bob, 2.4, 5.4, 1.0, "#020617", 0.72);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(7.8 + armSwing, 15.5 + bob, 1.8, 0.7);
        ctx.fillStyle = "#eab68a";
        ctx.beginPath();
        ctx.arc(8.7 + armSwing, 17.2 + bob, 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#3b1c0a";
        ctx.lineWidth = 0.5;
        ctx.stroke();

        // Side-profile head
        const skin = ctx.createLinearGradient(5.2, 4, 13, 11.5);
        skin.addColorStop(0, "#f5caa2");
        skin.addColorStop(1, "#cf8f5a");
        rrect(ctx, 5.1, 4.1 + bob, 7.9, 7.5, 3.0, skin);
        strokeRRect(ctx, 5.1, 4.1 + bob, 7.9, 7.5, 3.0, "#2b160c", 0.76);

        // Swept-back dark quiff & fade facing right
        const hGrad = ctx.createLinearGradient(4, 0.5 + bob, 14, 6 + bob);
        hGrad.addColorStop(0, "#27272a");
        hGrad.addColorStop(0.55, "#111118");
        hGrad.addColorStop(1, "#09090b");
        ctx.fillStyle = hGrad;
        ctx.beginPath();
        ctx.moveTo(4.6, 6.8 + bob);
        ctx.quadraticCurveTo(4.1, 2.8 + bob, 6.6, 1.4 + bob);
        ctx.quadraticCurveTo(10.0, 0.2 + bob, 13.5, 1.2 + bob);
        ctx.lineTo(12.3, 3.0 + bob);
        ctx.lineTo(13.6, 4.6 + bob);
        ctx.lineTo(9.2, 4.4 + bob);
        ctx.lineTo(8.2, 7.2 + bob);
        ctx.lineTo(5.8, 7.2 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#52525b";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(6.4, 2.8 + bob);
        ctx.quadraticCurveTo(9.6, 1.6 + bob, 12.4, 2.2 + bob);
        ctx.stroke();

        // Warm cheek, side eye with catchlight & smile
        ctx.fillStyle = "rgba(244,114,94,0.2)";
        ctx.beginPath(); ctx.ellipse(10.8, 9.1 + bob, 0.9, 0.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(11.5, 7.9 + bob, 0.86, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(11.75, 7.6 + bob, 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#6c3424";
        ctx.lineWidth = 0.65;
        ctx.beginPath(); ctx.moveTo(10.6, 9.7 + bob); ctx.quadraticCurveTo(11.4, 10.2 + bob, 12.3, 9.7 + bob); ctx.stroke();

        register(scene, `player_${dir}_${f}`, c);
        continue;
      }

      // ---- FRONT (`down`) & BACK (`up`) WALK CYCLE ----
      rrect(ctx, 5.2, 17 + stepL, 3.0, 5.4, 1, "#273549");
      strokeRRect(ctx, 5.2, 17 + stepL, 3.0, 5.4, 1, "#0f172a", 0.65);
      rrect(ctx, 9.8, 17 + stepR, 3.0, 5.4, 1, "#273549");
      strokeRRect(ctx, 9.8, 17 + stepR, 3.0, 5.4, 1, "#0f172a", 0.65);
      rrect(ctx, 4.9, 20.8 + stepL, 3.6, 2.4, 0.9, "#faf8f5");
      strokeRRect(ctx, 4.9, 20.8 + stepL, 3.6, 2.4, 0.9, "#1e293b", 0.65);
      rrect(ctx, 9.5, 20.8 + stepR, 3.6, 2.4, 0.9, "#faf8f5");
      strokeRRect(ctx, 9.5, 20.8 + stepR, 3.6, 2.4, 0.9, "#1e293b", 0.65);
      ctx.fillStyle = "#e07a5f";
      ctx.fillRect(5.4, 21.9 + stepL, 2.6, 0.75);
      ctx.fillRect(10.0, 21.9 + stepR, 2.6, 0.75);

      const jacket = ctx.createLinearGradient(4, 10.5, 14, 19);
      jacket.addColorStop(0, "#273549");
      jacket.addColorStop(0.45, "#0f172a");
      jacket.addColorStop(1, "#020617");
      rrect(ctx, 3.8, 10.6 + bob, 10.4, 8.0, 2.7, jacket);
      strokeRRect(ctx, 3.8, 10.6 + bob, 10.4, 8.0, 2.7, "#020617", 1.05);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(4.8, 11.2 + bob, 8.4, 1.0);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(4.4, 17.5 + bob, 9.2, 0.9);
      if (dir === "down") {
        rrect(ctx, 7.2, 11.1 + bob, 3.6, 6.8, 0.6, "#faf8f5");
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 0.65;
        ctx.beginPath(); ctx.moveTo(7.7, 11.4 + bob); ctx.quadraticCurveTo(9, 12.6 + bob, 10.3, 11.4 + bob); ctx.stroke();
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(6.5, 11.2 + bob, 0.75, 6.7);
        ctx.fillRect(10.75, 11.2 + bob, 0.75, 6.7);
      } else {
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(6.0, 11.6 + bob, 6.0, 0.95);
        rrect(ctx, 5.8, 12.6 + bob, 6.4, 3.6, 1.2, "#9a5425");
        strokeRRect(ctx, 5.8, 12.6 + bob, 6.4, 3.6, 1.2, "#3b1c0a", 0.65);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(7.4, 13.4 + bob, 3.2, 0.75);
      }

      // Arms with golden-amber cuff trim
      rrect(ctx, 2.1, 11.8 + bob - stepL * 0.6, 2.4, 5.5, 1, "#0f172a");
      strokeRRect(ctx, 2.1, 11.8 + bob - stepL * 0.6, 2.4, 5.5, 1, "#020617", 0.78);
      rrect(ctx, 13.5, 11.8 + bob - stepR * 0.6, 2.4, 5.5, 1, "#0f172a");
      strokeRRect(ctx, 13.5, 11.8 + bob - stepR * 0.6, 2.4, 5.5, 1, "#020617", 0.78);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(2.4, 15.9 + bob - stepL * 0.6, 1.8, 0.75);
      ctx.fillRect(13.8, 15.9 + bob - stepR * 0.6, 1.8, 0.75);
      ctx.fillStyle = "#eab68a";
      ctx.beginPath();
      ctx.arc(3.45, 17.5 + bob - stepL * 0.6, 1.15, 0, Math.PI * 2);
      ctx.arc(14.55, 17.5 + bob - stepR * 0.6, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3b1c0a";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Head & swept-back quiff with close-cropped temple fade
      const skin = ctx.createLinearGradient(5, 4, 13, 12);
      skin.addColorStop(0, "#f5caa2");
      skin.addColorStop(1, "#cf8f5a");
      rrect(ctx, 4.7, 4.1 + bob, 8.6, 7.5, 3.2, skin);
      strokeRRect(ctx, 4.7, 4.1 + bob, 8.6, 7.5, 3.2, "#2b160c", 0.78);
      ctx.fillStyle = "#27272a";
      ctx.fillRect(4.5, 5.2 + bob, 1.0, 1.9);
      ctx.fillRect(12.5, 5.2 + bob, 1.0, 1.9);

      const hGrad = ctx.createLinearGradient(4, 0.5 + bob, 14, 6 + bob);
      hGrad.addColorStop(0, "#27272a");
      hGrad.addColorStop(0.55, "#111118");
      hGrad.addColorStop(1, "#09090b");
      ctx.fillStyle = hGrad;

      if (dir === "down") {
        ctx.beginPath();
        ctx.moveTo(4.4, 6.0 + bob);
        ctx.quadraticCurveTo(3.9, 3.0 + bob, 6.0, 1.8 + bob);
        ctx.lineTo(7.4, 0.4 + bob);
        ctx.quadraticCurveTo(9.8, -0.2 + bob, 11.4, 1.0 + bob);
        ctx.lineTo(13.0, 0.7 + bob);
        ctx.quadraticCurveTo(14.5, 2.2 + bob, 13.7, 5.9 + bob);
        ctx.lineTo(12.9, 4.6 + bob);
        ctx.quadraticCurveTo(10.0, 3.4 + bob, 7.2, 4.4 + bob);
        ctx.lineTo(5.1, 5.8 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#52525b";
        ctx.lineWidth = 0.85;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(6.6, 2.7 + bob);
        ctx.quadraticCurveTo(9.4, 1.4 + bob, 12.1, 2.0 + bob);
        ctx.stroke();
        ctx.fillStyle = "rgba(244,114,94,0.22)";
        ctx.beginPath();
        ctx.ellipse(6.0, 9.2 + bob, 1.0, 0.55, 0, 0, Math.PI * 2);
        ctx.ellipse(12.0, 9.2 + bob, 1.0, 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#1c1917";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(6.0, 6.6 + bob); ctx.lineTo(7.9, 6.3 + bob);
        ctx.moveTo(10.1, 6.3 + bob); ctx.lineTo(12.0, 6.6 + bob);
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(7.1, 7.9 + bob, 0.9, 0, Math.PI * 2);
        ctx.arc(10.9, 7.9 + bob, 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(7.4, 7.6 + bob, 0.35, 0, Math.PI * 2);
        ctx.arc(11.2, 7.6 + bob, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#6c3424";
        ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(7.9, 9.7 + bob); ctx.quadraticCurveTo(9, 10.4 + bob, 10.1, 9.7 + bob); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(4.3, 6.2 + bob);
        ctx.quadraticCurveTo(4.0, 2.6 + bob, 6.4, 1.4 + bob);
        ctx.lineTo(8.0, 0.5 + bob);
        ctx.quadraticCurveTo(10.4, 0.0 + bob, 12.2, 1.4 + bob);
        ctx.quadraticCurveTo(14.3, 2.8 + bob, 13.7, 6.2 + bob);
        ctx.closePath();
        ctx.fill();
        rrect(ctx, 4.7, 4.6 + bob, 8.6, 4.6, 1.6, "#18181b");
        ctx.fillStyle = "#3f3f46";
        ctx.fillRect(5.4, 8.0 + bob, 7.2, 1.1);
        ctx.strokeStyle = "#52525b";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(6.2, 2.8 + bob);
        ctx.quadraticCurveTo(9.4, 1.5 + bob, 12.2, 2.8 + bob);
        ctx.stroke();
      }

      register(scene, `player_${dir}_${f}`, c);
    }
  });
}

function generateEntityTextures(scene: Phaser.Scene) {
  // 5 Distinct, Expressive, Stylish Human NPCs (individual outfits, accessories & real eyes!)
  const humans: {
    key: string;
    skin: string;
    hair: string;
    hairStyle: "bob" | "short" | "bun" | "cap" | "wavy";
    top: string;
    accent: string;
    pants: string;
    shoes: string;
    accessory: "tote" | "scarf" | "earring" | "varsity" | "messenger";
  }[] = [
    { key: "npc_human_0", skin: "#eab68a", hair: "#1f161a", hairStyle: "bob", top: "#6d28d9", accent: "#fef3c7", pants: "#1e293b", shoes: "#faf8f5", accessory: "tote" },
    { key: "npc_human_1", skin: "#d99b6c", hair: "#271c19", hairStyle: "short", top: "#b45309", accent: "#faf8f5", pants: "#1e293b", shoes: "#f8fafc", accessory: "scarf" },
    { key: "npc_human_2", skin: "#8d5524", hair: "#111827", hairStyle: "bun", top: "#be123c", accent: "#faf8f5", pants: "#18181b", shoes: "#f8fafc", accessory: "earring" },
    { key: "npc_human_3", skin: "#f1c29b", hair: "#1c1917", hairStyle: "cap", top: "#1d4ed8", accent: "#fef3c7", pants: "#1e293b", shoes: "#ffffff", accessory: "varsity" },
    { key: "npc_human_4", skin: "#c68655", hair: "#292524", hairStyle: "wavy", top: "#0f766e", accent: "#fef3c7", pants: "#292524", shoes: "#f5f5f4", accessory: "messenger" },
  ];

  humans.forEach((h) => {
    const dirs: ("down" | "up" | "left" | "right")[] = ["down", "up", "right", "left"];
    dirs.forEach((dir) => {
      for (let f = 0; f < 2; f++) {
        const [c, ctx] = makeCanvas(18, 24);
        const bob = f === 1 ? -0.9 : 0;
        const step = f === 1 ? 1.15 : -1.15;

        if (dir === "left") {
          ctx.translate(18, 0);
          ctx.scale(-1, 1);
        }

        shadowEllipse(ctx, 9.6, 21.8, 6.2, 2.1, 0.32);

        if (dir === "down" || dir === "up") {
          const leftLegY = 16 + (f === 1 ? -0.6 : 0.4);
          const rightLegY = 16 + (f === 1 ? 0.4 : -0.6);
          rrect(ctx, 5.4, leftLegY, 2.7, 4.8, 0.8, h.pants);
          strokeRRect(ctx, 5.4, leftLegY, 2.7, 4.8, 0.8, "#020617", 0.55);
          rrect(ctx, 9.9, rightLegY, 2.7, 4.8, 0.8, h.pants);
          strokeRRect(ctx, 9.9, rightLegY, 2.7, 4.8, 0.8, "#020617", 0.55);
          rrect(ctx, 5.0, leftLegY + 3.6, 3.4, 2.1, 0.8, h.shoes);
          strokeRRect(ctx, 5.0, leftLegY + 3.6, 3.4, 2.1, 0.8, "#0f172a", 0.55);
          rrect(ctx, 9.6, rightLegY + 3.6, 3.4, 2.1, 0.8, h.shoes);
          strokeRRect(ctx, 9.6, rightLegY + 3.6, 3.4, 2.1, 0.8, "#0f172a", 0.55);
          rrect(ctx, 4.3, 9.8 + bob, 9.4, 7.2, 2.5, h.top);
          strokeRRect(ctx, 4.3, 9.8 + bob, 9.4, 7.2, 2.5, "#090d16", 0.78);
          ctx.fillStyle = "rgba(255,250,240,0.2)";
          ctx.fillRect(5.2, 10.4 + bob, 5, 0.8);
          if (dir === "down") {
            rrect(ctx, 7.8, 10.3 + bob, 2.4, 5.8, 0.7, h.accent);
          }
          const sleeveCol = h.accessory === "varsity" ? "#fef3c7" : h.top;
          rrect(ctx, 2.6, 10.8 + bob + (dir === "down" ? step * 0.5 : -step * 0.5), 2.1, 4.8, 0.9, sleeveCol);
          strokeRRect(ctx, 2.6, 10.8 + bob + (dir === "down" ? step * 0.5 : -step * 0.5), 2.1, 4.8, 0.9, "#090d16", 0.6);
          rrect(ctx, 13.3, 10.8 + bob - (dir === "down" ? step * 0.5 : -step * 0.5), 2.1, 4.8, 0.9, sleeveCol);
          strokeRRect(ctx, 13.3, 10.8 + bob - (dir === "down" ? step * 0.5 : -step * 0.5), 2.1, 4.8, 0.9, "#090d16", 0.6);
          if (h.accessory === "tote" || h.accessory === "messenger") {
            ctx.strokeStyle = h.accessory === "tote" ? "#d97706" : "#78350f";
            ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.moveTo(5.2, 10.5 + bob); ctx.lineTo(12.2, 16.5 + bob); ctx.stroke();
            if (dir === "up") rrect(ctx, 10.4, 13.8 + bob, 3.2, 3.2, 0.8, h.accessory === "tote" ? "#d97706" : "#78350f");
          } else if (h.accessory === "scarf") {
            rrect(ctx, 5.6, 9.6 + bob, 6.8, 2.2, 1, "#e0f2fe");
            if (dir === "down") rrect(ctx, 10.2, 11.0 + bob, 1.8, 3.8, 0.7, "#bae6fd");
          }
          rrect(ctx, 4.7, 3.1 + bob, 8.6, 7.3, 3.2, h.skin);
          strokeRRect(ctx, 4.7, 3.1 + bob, 8.6, 7.3, 3.2, "#2b160c", 0.72);
          if (dir === "down") {
            ctx.fillStyle = "rgba(244,114,94,0.22)";
            ctx.beginPath();
            ctx.ellipse(6.1, 8.1 + bob, 0.9, 0.5, 0, 0, Math.PI * 2);
            ctx.ellipse(11.9, 8.1 + bob, 0.9, 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(7.1, 7.0 + bob, 0.85, 0, Math.PI * 2);
            ctx.arc(10.9, 7.0 + bob, 0.85, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(7.35, 6.72 + bob, 0.3, 0, Math.PI * 2);
            ctx.arc(11.15, 6.72 + bob, 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#6c3424";
            ctx.lineWidth = 0.65;
            ctx.beginPath(); ctx.moveTo(7.9, 8.8 + bob); ctx.quadraticCurveTo(9, 9.5 + bob, 10.1, 8.8 + bob); ctx.stroke();
            if (h.accessory === "earring") {
              ctx.fillStyle = "#fbbf24";
              ctx.beginPath(); ctx.arc(4.7, 7.6 + bob, 0.75, 0, Math.PI * 2); ctx.arc(13.3, 7.6 + bob, 0.75, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = h.hair;
            if (h.hairStyle === "bun") {
              ctx.beginPath();
              ctx.arc(9, 1.8 + bob, 2.6, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = h.hairStyle === "cap" ? "#e11d48" : h.hair;
            ctx.beginPath();
            ctx.roundRect(4.2, 1.8 + bob, 9.6, 3.8, [3.2, 3.2, 1, 1]);
            ctx.fill();
            if (h.hairStyle === "cap") {
              rrect(ctx, 3, 4.4 + bob, 12, 1.2, 0.6, "#9f1239");
            } else if (h.hairStyle === "bob" || h.hairStyle === "wavy") {
              rrect(ctx, 4, 4.2 + bob, 1.4, 5, 0.6, h.hair);
              rrect(ctx, 12.6, 4.2 + bob, 1.4, 5, 0.6, h.hair);
              if (h.hairStyle === "bob") {
                ctx.fillStyle = "#f472b6";
                ctx.fillRect(5.6, 4.0 + bob, 1.6, 0.8);
              }
            }
          } else {
            // Back of head (`up`) — full hair/cap coverage, zero face features
            ctx.fillStyle = h.hairStyle === "cap" ? "#e11d48" : h.hair;
            ctx.beginPath();
            ctx.roundRect(4.2, 1.9 + bob, 9.6, h.hairStyle === "bob" || h.hairStyle === "wavy" ? 7.6 : 6.4, [3.4, 3.4, 2, 2]);
            ctx.fill();
            if (h.hairStyle === "bun") {
              ctx.fillStyle = h.hair;
              ctx.beginPath();
              ctx.arc(9, 3.0 + bob, 2.5, 0, Math.PI * 2);
              ctx.fill();
            } else if (h.hairStyle === "cap") {
              rrect(ctx, 6.2, 6.4 + bob, 5.6, 1.5, 0.7, "#9f1239");
            }
          }
        } else {
          // Clean side profile (`right`, mirrored for `left`) with arm/leg walk stride!
          rrect(ctx, 7.6 - step, 16, 2.8, 4.8, 0.8, h.pants);
          strokeRRect(ctx, 7.6 - step, 16, 2.8, 4.8, 0.8, "#020617", 0.55);
          rrect(ctx, 7.4 - step, 19.6, 3.9, 2.1, 0.8, h.shoes);
          strokeRRect(ctx, 7.4 - step, 19.6, 3.9, 2.1, 0.8, "#0f172a", 0.55);
          rrect(ctx, 7.6 + step, 16, 2.8, 4.8, 0.8, h.pants);
          strokeRRect(ctx, 7.6 + step, 16, 2.8, 4.8, 0.8, "#020617", 0.55);
          rrect(ctx, 7.4 + step, 19.6, 3.9, 2.1, 0.8, h.shoes);
          strokeRRect(ctx, 7.4 + step, 19.6, 3.9, 2.1, 0.8, "#0f172a", 0.55);

          // Side torso
          rrect(ctx, 5.4, 9.8 + bob, 7.2, 7.2, 2.4, h.top);
          strokeRRect(ctx, 5.4, 9.8 + bob, 7.2, 7.2, 2.4, "#090d16", 0.78);
          if (h.accessory === "scarf") rrect(ctx, 5.6, 9.5 + bob, 6.8, 2.0, 0.9, "#e0f2fe");
          // Swinging side arm
          const sleeveCol = h.accessory === "varsity" ? "#fef3c7" : h.top;
          rrect(ctx, 7.6 - step * 0.9, 10.8 + bob, 2.4, 4.8, 0.9, sleeveCol);
          strokeRRect(ctx, 7.6 - step * 0.9, 10.8 + bob, 2.4, 4.8, 0.9, "#090d16", 0.6);

          // Side head & eye looking right
          rrect(ctx, 5.2, 3.1 + bob, 7.8, 7.3, 3.0, h.skin);
          strokeRRect(ctx, 5.2, 3.1 + bob, 7.8, 7.3, 3.0, "#2b160c", 0.72);
          ctx.fillStyle = "rgba(244,114,94,0.22)";
          ctx.beginPath(); ctx.ellipse(10.8, 8.1 + bob, 0.85, 0.45, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.beginPath(); ctx.arc(10.9, 6.9 + bob, 0.82, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(11.15, 6.65 + bob, 0.28, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#6c3424";
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(10.8, 8.8 + bob); ctx.lineTo(12.2, 8.6 + bob); ctx.stroke();

          // Side hair / cap brim
          ctx.fillStyle = h.hairStyle === "cap" ? "#e11d48" : h.hair;
          ctx.beginPath();
          ctx.roundRect(4.5, 1.8 + bob, 8.8, 3.8, [3.2, 3.2, 1, 1]);
          ctx.fill();
          if (h.hairStyle === "cap") {
            rrect(ctx, 8.8, 4.4 + bob, 6.0, 1.2, 0.6, "#9f1239");
          } else if (h.hairStyle === "bun") {
            ctx.fillStyle = h.hair;
            ctx.beginPath(); ctx.arc(4.8, 4.2 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
          } else if (h.hairStyle === "bob" || h.hairStyle === "wavy") {
            rrect(ctx, 4.5, 4.2 + bob, 3.0, 5.2, 0.8, h.hair);
          }
        }

        register(scene, `${h.key}_${dir}_${f}`, c);
        if (dir === "down") {
          register(scene, `${h.key}_${f}`, c);
        }
      }
    });
  });

  // 2 Sleek Robots
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(18, 22);
    const bob = f === 1 ? -0.9 : 0;
    shadowEllipse(ctx, 9, 19.5, 5.5, 2, 0.25);
    rrect(ctx, 8, 1 + bob, 2, 3, 0.8, "#94a3b8");
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(9, 1.5 + bob, 1.5, 0, Math.PI * 2);
    ctx.fill();
    rrect(ctx, 3.5, 4 + bob, 11, 8.2, 3.2, "#f8fafc");
    rrect(ctx, 4.8, 5.8 + bob, 8.4, 4.2, 1.5, "#0f172a");
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(7.1, 7.9 + bob, 1.1, 0, Math.PI * 2);
    ctx.arc(10.9, 7.9 + bob, 1.1, 0, Math.PI * 2);
    ctx.fill();
    rrect(ctx, 4.8, 12.4 + bob, 8.4, 5.6, 2, "#cbd5e1");
    rrect(ctx, 7, 13.8 + bob, 4, 2.2, 0.8, "#0ea5e9");
    register(scene, `npc_bot_classic_${f}`, c);
    register(scene, `npc_bot_${f}`, c);
  }
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(18, 22);
    const bob = f === 1 ? -0.9 : 0;
    shadowEllipse(ctx, 9, 19.5, 5.5, 2, 0.25);
    rrect(ctx, 8, 0.5 + bob, 2, 3, 0.8, "#fbbf24");
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(9, 1.2 + bob, 1.6, 0, Math.PI * 2);
    ctx.fill();
    rrect(ctx, 3, 3.5 + bob, 12, 8.5, 2.5, "#ec4899");
    rrect(ctx, 4.4, 5.2 + bob, 9.2, 4.8, 1.2, "#0f0720");
    ctx.fillStyle = f === 0 ? "#4ade80" : "#fde047";
    ctx.beginPath();
    ctx.arc(7, 7.6 + bob, 1.1, 0, Math.PI * 2);
    ctx.arc(11, 7.6 + bob, 1.1, 0, Math.PI * 2);
    ctx.fill();
    rrect(ctx, 4.5, 12.2 + bob, 9, 5.8, 2, "#312e81");
    rrect(ctx, 7, 13.6 + bob, 4, 2.4, 0.8, "#38bdf8");
    register(scene, `npc_bot_arcade_${f}`, c);
  }

  // Living Animals: 4-Directional Golden Dog & Ginger Cat (down, up, right, left × 2 frames!)
  (["down", "up", "right", "left"] as const).forEach((dir) => {
    for (let f = 0; f < 2; f++) {
      // Golden Dog (18x14)
      const [c, ctx] = makeCanvas(18, 14);
      const step = f === 0 ? -0.8 : 0.8;
      if (dir === "left") {
        ctx.translate(18, 0);
        ctx.scale(-1, 1);
      }
      shadowEllipse(ctx, 9, 12, dir === "right" || dir === "left" ? 6.2 : 4.2, 1.6, 0.22);

      if (dir === "right" || dir === "left") {
        // Side profile with wagging tail & leg stride
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(3.5, 6.5);
        ctx.lineTo(1.5, f === 0 ? 3.5 : 5);
        ctx.stroke();
        rrect(ctx, 3.5, 5.2, 9.5, 5.2, 2.4, "#f59e0b");
        rrect(ctx, 5, 8.2, 6.5, 2.2, 1, "#fef3c7");
        rrect(ctx, 4.2 + step * 0.4, 9.4, 1.6, 2.8, 0.6, "#b45309");
        rrect(ctx, 10.6 - step * 0.4, 9.4, 1.6, 2.8, 0.6, "#b45309");
        rrect(ctx, 10.5, 2.2, 5.6, 5.4, 2.2, "#fbbf24");
        rrect(ctx, 10.2, 3.4, 1.8, 3.2, 0.8, "#b45309");
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(14.5, 4.2, 0.65, 0, Math.PI * 2);
        ctx.arc(16, 5.6, 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (dir === "down") {
        // Front view facing viewer
        rrect(ctx, 6.2, 9.2 + step * 0.4, 1.8, 2.9, 0.6, "#b45309");
        rrect(ctx, 10.0, 9.2 - step * 0.4, 1.8, 2.9, 0.6, "#b45309");
        rrect(ctx, 5.8, 5.8, 6.4, 4.4, 2, "#f59e0b");
        rrect(ctx, 7.2, 7.6, 3.6, 2.2, 0.9, "#fef3c7");
        rrect(ctx, 5.2, 1.8, 7.6, 5.8, 2.4, "#fbbf24");
        rrect(ctx, 4.2, 3.0, 1.8, 3.4, 0.8, "#b45309");
        rrect(ctx, 12.0, 3.0, 1.8, 3.4, 0.8, "#b45309");
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(7.6, 4.1, 0.65, 0, Math.PI * 2);
        ctx.arc(10.4, 4.1, 0.65, 0, Math.PI * 2);
        ctx.arc(9, 5.7, 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Back view (`up`) walking away with wagging tail
        rrect(ctx, 6.2, 9.2 - step * 0.4, 1.8, 2.9, 0.6, "#b45309");
        rrect(ctx, 10.0, 9.2 + step * 0.4, 1.8, 2.9, 0.6, "#b45309");
        rrect(ctx, 5.8, 4.4, 6.4, 5.6, 2.2, "#f59e0b");
        rrect(ctx, 5.6, 1.8, 6.8, 4.2, 2, "#fbbf24");
        rrect(ctx, 4.6, 2.6, 1.6, 2.8, 0.7, "#b45309");
        rrect(ctx, 11.8, 2.6, 1.6, 2.8, 0.7, "#b45309");
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(9, 8.2);
        ctx.lineTo(f === 0 ? 7.2 : 10.8, 5.8);
        ctx.stroke();
      }
      register(scene, `animal_dog_${dir}_${f}`, c);
      if (dir === "right") register(scene, `animal_dog_${f}`, c);
    }
  });

  (["down", "up", "right", "left"] as const).forEach((dir) => {
    for (let f = 0; f < 2; f++) {
      // Ginger Cat (16x13)
      const [c, ctx] = makeCanvas(16, 13);
      const step = f === 0 ? -0.6 : 0.6;
      if (dir === "left") {
        ctx.translate(16, 0);
        ctx.scale(-1, 1);
      }
      shadowEllipse(ctx, 8, 11, dir === "right" || dir === "left" ? 5.2 : 3.6, 1.4, 0.22);

      if (dir === "right" || dir === "left") {
        ctx.strokeStyle = "#c2410c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(3, 7);
        ctx.quadraticCurveTo(1, 3.5, f === 0 ? 3 : 4.2, 2.5);
        ctx.stroke();
        rrect(ctx, 3, 5.5, 8, 4.2, 2, "#fb923c");
        rrect(ctx, 3.8 + step * 0.4, 8.8, 1.4, 2.4, 0.5, "#ea580c");
        rrect(ctx, 9 - step * 0.4, 8.8, 1.4, 2.4, 0.5, "#ea580c");
        rrect(ctx, 9.2, 3, 5, 4.6, 2, "#fdba74");
        ctx.fillStyle = "#ea580c";
        ctx.beginPath();
        ctx.moveTo(9.8, 3.5); ctx.lineTo(10.6, 1); ctx.lineTo(11.6, 3.2);
        ctx.moveTo(12.2, 3.2); ctx.lineTo(13.2, 1); ctx.lineTo(14, 3.5);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(12.9, 4.8, 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (dir === "down") {
        rrect(ctx, 5.4, 8.6 + step * 0.3, 1.5, 2.5, 0.5, "#ea580c");
        rrect(ctx, 9.1, 8.6 - step * 0.3, 1.5, 2.5, 0.5, "#ea580c");
        rrect(ctx, 5.0, 5.8, 6.0, 3.6, 1.7, "#fb923c");
        rrect(ctx, 4.8, 2.6, 6.4, 4.8, 2, "#fdba74");
        ctx.fillStyle = "#ea580c";
        ctx.beginPath();
        ctx.moveTo(5.2, 3.2); ctx.lineTo(6.0, 0.9); ctx.lineTo(7.1, 2.9);
        ctx.moveTo(8.9, 2.9); ctx.lineTo(10.0, 0.9); ctx.lineTo(10.8, 3.2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(6.8, 4.6, 0.55, 0, Math.PI * 2);
        ctx.arc(9.2, 4.6, 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(8, 5.7, 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Back view (`up`) with curled upright tail
        rrect(ctx, 5.4, 8.6 - step * 0.3, 1.5, 2.5, 0.5, "#ea580c");
        rrect(ctx, 9.1, 8.6 + step * 0.3, 1.5, 2.5, 0.5, "#ea580c");
        rrect(ctx, 5.0, 4.6, 6.0, 4.8, 1.9, "#fb923c");
        rrect(ctx, 5.0, 2.4, 6.0, 3.8, 1.8, "#fdba74");
        ctx.fillStyle = "#ea580c";
        ctx.beginPath();
        ctx.moveTo(5.4, 3.0); ctx.lineTo(6.2, 0.9); ctx.lineTo(7.2, 2.8);
        ctx.moveTo(8.8, 2.8); ctx.lineTo(9.8, 0.9); ctx.lineTo(10.6, 3.0);
        ctx.fill();
        ctx.strokeStyle = "#c2410c";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(8, 8.2);
        ctx.quadraticCurveTo(f === 0 ? 5.6 : 10.4, 5.2, f === 0 ? 6.8 : 9.2, 3.6);
        ctx.stroke();
      }
      register(scene, `animal_cat_${dir}_${f}`, c);
      if (dir === "right") register(scene, `animal_cat_${f}`, c);
    }
  });
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(12, 10);
    shadowEllipse(ctx, 6, 8.5, 3.8, 1.2, 0.2);
    rrect(ctx, 2.5, 3.5, 5.6, 3.4, 1.7, "#f8fafc");
    ctx.fillStyle = f === 0 ? "#cbd5e1" : "#94a3b8";
    ctx.beginPath();
    ctx.ellipse(4.8, f === 0 ? 4.8 : 3.2, 2.2, 1.1, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(7.8, 3.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(9.4, 3.2);
    ctx.lineTo(11.2, 3.9);
    ctx.lineTo(9.4, 4.5);
    ctx.fill();
    register(scene, `sprite_bird_${f}`, c);
  }
  register(scene, "sprite_bird", scene.textures.get("sprite_bird_0").getSourceImage() as HTMLCanvasElement);

  // Metro Express Car
  {
    const [c, ctx] = makeCanvas(16, 30);
    const body = ctx.createLinearGradient(0, 0, 16, 0);
    body.addColorStop(0, "#059669");
    body.addColorStop(0.5, "#10b981");
    body.addColorStop(1, "#047857");
    rrect(ctx, 1.5, 1, 13, 28, 3, body);
    rrect(ctx, 3.2, 4, 9.6, 5.5, 1.2, "#d1fae5");
    rrect(ctx, 3.2, 12.2, 9.6, 5.5, 1.2, "#d1fae5");
    rrect(ctx, 3.2, 20.4, 9.6, 4.5, 1.2, "#d1fae5");
    rrect(ctx, 2, 0.5, 12, 2, 1, "#fde047");
    register(scene, "sprite_train", c);
  }

  // 5 Distinct 32-Bit HD City Vehicles (realistic scale vs 18x26–21x29 avatars)
  const drawCarBase = (
    key: string,
    bodyTop: string,
    bodyBot: string,
    roofCol: string,
    type: "taxi" | "ev" | "suv" | "van" | "sedan"
  ) => {
    const w = type === "van" ? 54 : type === "suv" ? 49 : 46;
    const h = type === "van" ? 25 : type === "suv" ? 24 : 22;
    const [c, ctx] = makeCanvas(w, h);
    shadowEllipse(ctx, w / 2 + 1.5, h - 2.2, w * 0.47, 3.8, 0.34);

    const body = ctx.createLinearGradient(0, 7, 0, h - 3);
    body.addColorStop(0, bodyTop);
    body.addColorStop(0.58, bodyBot);
    body.addColorStop(1, "#0f172a");

    if (type === "van") {
      // Delivery / Camper Van (54x25)
      rrect(ctx, 2, 3.5, 37, 16.5, 3.4, body);
      strokeRRect(ctx, 2, 3.5, 37, 16.5, 3.4, "#090d16", 1);
      rrect(ctx, 37, 8.5, 14.5, 11.5, 3, "#cbd5e1");
      strokeRRect(ctx, 37, 8.5, 14.5, 11.5, 3, "#090d16", 0.95);
      // Cab windshield & side window
      rrect(ctx, 37.5, 5, 10, 7.2, 1.8, "#0f172a");
      ctx.fillStyle = "rgba(186,230,253,0.48)";
      ctx.fillRect(39, 5.8, 4.2, 5.2);
      // Accent stripe & roof beacon
      rrect(ctx, 3.5, 12.2, 34, 2.6, 0.8, "#10b981");
      rrect(ctx, 18.5, 1.2, 5.5, 2.5, 1, "#f59e0b");
      // Cargo door seam
      ctx.strokeStyle = "rgba(15,23,42,0.35)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(21, 4.5);
      ctx.lineTo(21, 19.5);
      ctx.stroke();
    } else if (type === "suv") {
      // Full-size SUV (49x24)
      rrect(ctx, 2.2, 8.5, w - 4.4, 11.2, 3.2, body);
      strokeRRect(ctx, 2.2, 8.5, w - 4.4, 11.2, 3.2, "#090d16", 1);
      rrect(ctx, 6.2, 2.8, 30.5, 8.2, 2.8, roofCol);
      strokeRRect(ctx, 6.2, 2.8, 30.5, 8.2, 2.8, "#090d16", 0.95);
      // Rear & front cabin windows
      rrect(ctx, 9, 4.0, 10.5, 5.2, 1.2, "#0f172a");
      rrect(ctx, 21.5, 4.0, 11.5, 5.2, 1.2, "#0f172a");
      ctx.fillStyle = "rgba(186,230,253,0.45)";
      ctx.fillRect(10.2, 4.6, 3.6, 3.6);
      ctx.fillRect(22.8, 4.6, 4.2, 3.6);
      // Roof rack rails
      rrect(ctx, 8, 1.2, 26, 1.6, 0.7, "#1e293b");
      // Door seam & side mirror
      ctx.strokeStyle = "rgba(15,23,42,0.4)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(21, 9.2);
      ctx.lineTo(21, 19.2);
      ctx.stroke();
      rrect(ctx, 32.5, 8.2, 2.2, 1.6, 0.6, "#1e293b");
    } else {
      // City Sedan / Taxi / EV (46x22)
      rrect(ctx, 2, 7.6, w - 4, 10.2, 3.2, body);
      strokeRRect(ctx, 2, 7.6, w - 4, 10.2, 3.2, "#090d16", 1);
      rrect(ctx, 10, 2.0, 24, 7.6, 3.0, roofCol);
      strokeRRect(ctx, 10, 2.0, 24, 7.6, 3.0, "#090d16", 0.95);
      // Cabin glass
      const glassCol = type === "ev" ? "#38bdf8" : "#0f172a";
      rrect(ctx, 12.6, 3.2, 8.2, 4.8, 1.2, glassCol);
      rrect(ctx, 22.6, 3.2, 8.6, 4.8, 1.2, glassCol);
      ctx.fillStyle = "rgba(255,255,255,0.42)";
      ctx.fillRect(13.6, 3.7, 3.0, 3.4);
      ctx.fillRect(23.6, 3.7, 3.2, 3.4);
      // Door seam & side mirror
      ctx.strokeStyle = "rgba(15,23,42,0.38)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(22, 8.2);
      ctx.lineTo(22, 17.2);
      ctx.stroke();
      rrect(ctx, 30.2, 7.4, 2.1, 1.5, 0.5, "#1e293b");
      if (type === "taxi") {
        rrect(ctx, 17.8, 0.3, 8.5, 2.4, 0.8, "#fef9c3");
        strokeRRect(ctx, 17.8, 0.3, 8.5, 2.4, 0.8, "#ca8a04", 0.6);
        for (let x = 7; x <= 36; x += 5) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(x, 12.2, 2.8, 1.8);
        }
      }
    }
    // Crisp specular body highlight crease
    ctx.fillStyle = "rgba(255,252,240,0.34)";
    ctx.fillRect(4.5, 9.2, w - 9, 1.1);

    // Wheels with dark tire + alloy rims
    [9.5, w - 10.5].forEach((wx) => {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(wx, h - 4.4, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(wx, h - 4.4, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.arc(wx, h - 4.4, 0.7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Headlight & taillight
    rrect(ctx, w - 4.2, 10.4, 2.8, 3.0, 0.8, "#fef08a");
    rrect(ctx, 1.4, 10.4, 2.2, 3.0, 0.7, "#ef4444");

    register(scene, key, c);
  };

  drawCarBase("car_taxi", "#fde047", "#ca8a04", "#eab308", "taxi");
  drawCarBase("car_ev", "#38bdf8", "#0369a1", "#0f172a", "ev");
  drawCarBase("car_suv", "#fb7185", "#9f1239", "#e11d48", "suv");
  drawCarBase("car_van", "#f8fafc", "#cbd5e1", "#e2e8f0", "van");
  drawCarBase("car_sedan", "#64748b", "#1e293b", "#475569", "sedan");
  // Legacy alias
  register(scene, "sprite_car", scene.textures.get("car_sedan").getSourceImage() as HTMLCanvasElement);
}
