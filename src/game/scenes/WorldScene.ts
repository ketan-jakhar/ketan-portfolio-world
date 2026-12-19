import * as Phaser from "phaser";
import {
  MAP_COLS,
  MAP_ROWS,
  NPCS,
  TILE_SIZE,
  ZONES,
  ZONE_MAP,
  type NpcDefinition,
  type ZoneId,
} from "@/data/portfolio";
import { eventBus, type InteractablePayload, type ThemeMode } from "@/game/events";
import { retroAudio } from "@/game/systems/audio";
import { buildWorldMap, type WorldMapData } from "@/game/systems/mapData";
import { findPath, type GridPoint } from "@/game/systems/pathfinding";
import { generateWorldTextures, getNpcSpriteBase, HD_DISPLAY_INV } from "@/game/systems/textures";
import { formatActionPrompt, isCompactOrTouch } from "@/lib/input";

const BASE_SPEED = 116;
const SPRINT_MULT = 1.62;
const CHAI_MULT = 1.42;

interface WalkerEntity {
  sprite: Phaser.GameObjects.Sprite;
  spriteBase: string;
  speed: number;
  nodeIdx: number;
  waitTimer: number;
  isAnimal?: boolean;
}

interface CarEntity {
  sprite: Phaser.GameObjects.Sprite;
  brakeGlow: Phaser.GameObjects.Rectangle;
  headlight: Phaser.GameObjects.Image;
  speed: number;
  currentSpeed: number;
  dir: 1 | -1;
  halfW: number;
}

interface BlossomParticle {
  rect: Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  life: number;
}

export class WorldScene extends Phaser.Scene {
  private mapData!: WorldMapData;
  private player!: Phaser.GameObjects.Sprite;
  private playerX = 32 * TILE_SIZE + TILE_SIZE / 2;
  private playerY = 27 * TILE_SIZE + TILE_SIZE / 2;
  private facing: "down" | "up" | "left" | "right" = "down";
  private walkAnimTimer = 0;
  private walkFrame = 0;
  private stepSoundTimer = 0;
  private dustTimer = 0;
  private chaiBoostUntil = 0;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  private keyShift!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private joystickVec = { x: 0, y: 0 };
  private mobileSprint = false;
  private pausedByModal = false;

  private movePath: GridPoint[] = [];
  private pathMarker!: Phaser.GameObjects.Arc;
  private pendingInteractAfterWalk: InteractablePayload | null = null;

  private waterSprites: Phaser.GameObjects.Image[] = [];
  private trafficSprites: Phaser.GameObjects.Image[] = [];
  private waterFrame = 0;
  private waterWaveFrame = 0;
  private waterWaveTimer = 0;
  private trafficFrame = 0;
  private waterTimer = 0;
  private trafficTimer = 0;
  private enterPrompts: Map<ZoneId, Phaser.GameObjects.Text> = new Map();
  private npcPrompts: Map<string, Phaser.GameObjects.Text> = new Map();
  private npcSprites: { def: NpcDefinition; sprite: Phaser.GameObjects.Sprite; spriteBase: string }[] = [];
  private spawnZoneId: ZoneId | null = null;
  private questMarkers: Map<ZoneId, Phaser.GameObjects.Image> = new Map();
  private visitedZones: Set<ZoneId> = new Set();
  private bugs: WalkerEntity[] = [];
  private fountainSprite: Phaser.GameObjects.Image | null = null;
  private fountainFrame = 0;
  private fountainTimer = 0;
  private walkers: WalkerEntity[] = [];
  private animTick = 0;
  private isCompact = false;
  private bugsSquashed = 0;
  private clouds: { img: Phaser.GameObjects.Image; speed: number }[] = [];
  private ledDots: Phaser.GameObjects.Rectangle[] = [];
  private buildingGlows: Phaser.GameObjects.Image[] = [];
  private chaiAura!: Phaser.GameObjects.Arc;
  private heroRing!: Phaser.GameObjects.Ellipse;
  private heroArrow!: Phaser.GameObjects.Triangle;
  private trainCars: Phaser.GameObjects.Sprite[] = [];
  private trainY = -80;
  private cars: CarEntity[] = [];
  private solidBoxes: { cx: number; cy: number; hw: number; hh: number }[] = [];
  private birds: { sprite: Phaser.GameObjects.Sprite; vx: number; vy: number; homeX: number; homeY: number; hopTimer: number }[] = [];
  private petals: BlossomParticle[] = [];
  private steamTimer = 0;

  private themeOverlay!: Phaser.GameObjects.Rectangle;
  private vignetteOverlay!: Phaser.GameObjects.Image;
  private sunbeams: Phaser.GameObjects.Image[] = [];
  private lanternGlows: Phaser.GameObjects.Image[] = [];
  private currentTheme: ThemeMode = "light";
  private isTouch = false;

  private activeZoneId: ZoneId = "hub";
  private lastInteractKey = "";
  private posEmitTimer = 0;
  private unsubs: (() => void)[] = [];

  constructor() {
    super("WorldScene");
  }

  init(data?: { spawnZoneId?: ZoneId }) {
    this.spawnZoneId = data?.spawnZoneId ?? null;
    this.movePath = [];
    this.pendingInteractAfterWalk = null;
    this.joystickVec = { x: 0, y: 0 };
    this.lastInteractKey = "";
    this.pausedByModal = false;
  }

  create() {
    // Reset all scene arrays cleanly when returning from InteriorScene!
    this.waterSprites = [];
    this.trafficSprites = [];
    this.npcSprites = [];
    this.questMarkers.clear();
    this.enterPrompts.clear();
    this.npcPrompts.clear();
    this.bugs = [];
    this.walkers = [];
    this.fountainSprite = null;
    this.isCompact = typeof window !== "undefined" && window.innerWidth < 768;
    this.isTouch = isCompactOrTouch();
    this.sunbeams = [];
    this.trainCars = [];
    this.cars = [];
    this.solidBoxes = [];
    this.clouds = [];
    this.ledDots = [];
    this.buildingGlows = [];
    this.birds = [];
    this.petals = [];
    this.lanternGlows = [];
    this.unsubs.forEach((u) => u());
    this.unsubs = [];

    generateWorldTextures(this);
    this.mapData = buildWorldMap();

    const worldW = MAP_COLS * TILE_SIZE;
    const worldH = MAP_ROWS * TILE_SIZE;

    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.cameras.main.setBounds(0, -48, worldW, worldH + 48);
    this.cameras.main.setRoundPixels(true);

    this.buildTerrain();
    this.buildStructuresAndProps();
    this.buildAmbientEntities();

    this.pathMarker = this.add.circle(0, 0, 7, 0x38bdf8, 0.28);
    this.pathMarker.setStrokeStyle(1.5, 0x38bdf8, 0.95);
    this.pathMarker.setVisible(false);
    this.pathMarker.setDepth(5);

    const startZone = this.spawnZoneId && ZONE_MAP[this.spawnZoneId] ? ZONE_MAP[this.spawnZoneId] : ZONE_MAP.hub;
    this.playerX = startZone.spawnTile.x * TILE_SIZE + TILE_SIZE / 2;
    this.playerY = startZone.spawnTile.y * TILE_SIZE + TILE_SIZE / 2;
    const heroScale = HD_DISPLAY_INV * 1.14;
    this.player = this.add.sprite(this.playerX, this.playerY, "player_down_0").setScale(heroScale);
    this.player.setOrigin(0.5, 0.85);
    this.player.setDepth(this.playerY);

    // Sleek subtle ground locator ring under MC's feet so player is unmistakable in any crowd!
    this.heroRing = this.add.ellipse(this.playerX, this.playerY + 1, 20, 9, 0x38bdf8, 0.16);
    this.heroRing.setStrokeStyle(1.4, 0x0ea5e9, 0.88);
    this.heroRing.setDepth(this.playerY - 2);

    // Crisp floating sky-blue locator chevron above MC's head
    this.heroArrow = this.add.triangle(this.playerX, this.playerY - 30, 0, 0, 7, 0, 3.5, 5, 0xfbbf24, 0.95);
    this.heroArrow.setStrokeStyle(1, 0x0f172a, 0.9);
    this.heroArrow.setDepth(925);

    // Subtle golden speed aura shown only while Chai Boost is active!
    this.chaiAura = this.add.circle(this.playerX, this.playerY + 1, 11.5, 0xfbbf24, 0.2);
    this.chaiAura.setStrokeStyle(1.5, 0xfbbf24, 0.95);
    this.chaiAura.setVisible(false);
    this.chaiAura.setDepth(this.playerY - 1);

    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.updateCameraZoom();

    this.themeOverlay = this.add.rectangle(0, 0, 4000, 4000, 0x0b1026, 0);
    this.themeOverlay.setScrollFactor(0);
    this.themeOverlay.setDepth(9999);

    // Subtle cinematic edge vignette fixed to the camera (zero cost, huge indie-game depth!)
    this.vignetteOverlay = this.add.image(
      this.scale.width / 2,
      this.scale.height / 2,
      "fx_vignette"
    );
    this.vignetteOverlay.setScrollFactor(0);
    this.vignetteOverlay.setDepth(9998);
    this.vignetteOverlay.setDisplaySize(this.scale.width * 1.15, this.scale.height * 1.15);
    this.vignetteOverlay.setAlpha(0.32);

    const initialTheme: ThemeMode =
      typeof document !== "undefined" && document.documentElement.dataset.theme === "dark"
        ? "dark"
        : "light";
    this.applyTheme(initialTheme);

    this.setupInputs();
    this.setupEventBridge();

    this.scale.on("resize", this.updateCameraZoom, this);

    eventBus.emit("player:moved", {
      tileX: Math.floor(this.playerX / TILE_SIZE),
      tileY: Math.floor(this.playerY / TILE_SIZE),
      facing: this.facing,
    });
    eventBus.emit("zone:entered", startZone.id);
    eventBus.emit("game:ready");

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubs.forEach((u) => u());
      this.unsubs = [];
      this.tweens.killAll();
      this.scale.off("resize", this.updateCameraZoom, this);
    });
  }

  private buildTerrain() {
    for (let r = 0; r < this.mapData.rows; r++) {
      for (let c = 0; c < this.mapData.cols; c++) {
        const kind = this.mapData.tiles[r][c];
        const x = c * TILE_SIZE + TILE_SIZE / 2;
        const y = r * TILE_SIZE + TILE_SIZE / 2;
        const hash = (c * 13 + r * 7) & 3;

        let key = "tile_grass_0";
        if (kind === "grass") key = `tile_grass_${hash}`;
        else if (kind === "sidewalk") key = `tile_sidewalk_${hash}`;
        else if (kind === "plaza") key = `tile_plaza_${hash}`;
        else if (kind === "plaza_mosaic") key = "tile_plaza_mosaic";
        else if (kind === "road_h") key = "tile_road_h";
        else if (kind === "road_v") key = "tile_road_v";
        else if (kind === "intersection") key = "tile_intersection";
        else if (kind === "crosswalk_h") key = "tile_crosswalk_h";
        else if (kind === "crosswalk_v") key = "tile_crosswalk_v";
        else if (kind === "water") key = "tile_water_0";
        else if (kind === "bridge") key = "tile_bridge";
        else if (kind === "rail") key = "tile_rail";

        const isWater = kind === "water";
        const img = this.add.image(x, y, key).setScale(isWater ? 1 : HD_DISPLAY_INV);
        img.setDepth(0);
        if (isWater) {
          this.waterSprites.push(img);
          // Crisp 16-bit coastal shoreline edges wherever water meets land!
          const isLand = (rr: number, cc: number) =>
            rr >= 0 && rr < this.mapData.rows && cc >= 0 && cc < this.mapData.cols && this.mapData.tiles[rr][cc] !== "water";
          if (isLand(r - 1, c)) this.add.image(x, y, "shore_n").setDepth(0.5);
          if (isLand(r + 1, c)) this.add.image(x, y, "shore_s").setDepth(0.5);
          if (isLand(r, c - 1)) this.add.image(x, y, "shore_w").setDepth(0.5);
          if (isLand(r, c + 1)) this.add.image(x, y, "shore_e").setDepth(0.5);
        }
      }
    }
  }

  private buildStructuresAndProps() {
    this.enterPrompts.clear();
    const crispLabel = (bg: string, color: string, size = "8.5px") => ({
      fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
      fontSize: size,
      fontStyle: "bold",
      color,
      backgroundColor: bg,
      padding: { x: 5, y: 2.5 },
      resolution: 3,
    });

    // Grand Animated Central Fountain right at the heart of the city plaza!
    {
      const f = this.mapData.fountain;
      const fx = f.centerTileX * TILE_SIZE;
      const fy = f.centerTileY * TILE_SIZE;
      this.fountainSprite = this.add
        .image(fx, fy, "city_fountain_0")
        .setScale(HD_DISPLAY_INV)
        .setOrigin(0.5, 0.52)
        .setDepth(fy + 6);
    }

    // City Buildings (all 8 have crisp 32-bit HD facades + "Press E to Enter"!)
    for (const b of this.mapData.buildings) {
      const bx = (b.tileX + b.w / 2) * TILE_SIZE;
      const by = (b.tileY + b.h) * TILE_SIZE;
      const sprite = this.add.image(bx, by, b.textureKey).setScale(HD_DISPLAY_INV);
      sprite.setOrigin(0.5, 1);
      // Keep north-facing south-row buildings cleanly behind player standing at north doorway
      const isNorthFacing = b.doorY < b.tileY;
      sprite.setDepth(isNorthFacing ? by - 2 : by - 12);

      // Soft ambient-occlusion shadow apron under the building base
      this.add
        .rectangle(bx + 2, by + 1, b.w * TILE_SIZE + 8, 9, 0x0c1022, 0.24)
        .setDepth(1.2);

      // Sleek glowing doorway threshold mat (subtle & refined, no harsh flat box)
      const doorX = b.doorX * TILE_SIZE + TILE_SIZE / 2;
      const doorY = b.doorY * TILE_SIZE + TILE_SIZE / 2;
      this.add
        .ellipse(doorX, doorY + 1, TILE_SIZE * 2.1, TILE_SIZE * 0.95, 0xfbbf24, 0.14)
        .setDepth(1.5);
      this.add
        .rectangle(
          doorX,
          doorY,
          TILE_SIZE * 1.45,
          TILE_SIZE * 0.65,
          Phaser.Display.Color.HexStringToColor(b.accent).color,
          0.62
        )
        .setStrokeStyle(1, 0xfef3c7, 0.85)
        .setDepth(2);

      // Warm/neon emissive window & sign glow activated in Dark/Night mode!
      const bGlow = this.add.image(bx, by - (b.h * TILE_SIZE) * 0.45, "fx_glow");
      bGlow.setTint(Phaser.Display.Color.HexStringToColor(b.accent).color);
      bGlow.setScale(b.w * 0.72, b.h * 0.55);
      bGlow.setAlpha(0);
      bGlow.setBlendMode(Phaser.BlendModes.ADD);
      bGlow.setDepth(10000);
      this.buildingGlows.push(bGlow);

      // Doorway warm lobby glow pool in Night mode
      const dGlow = this.add.image(doorX, doorY - 4, "fx_glow");
      dGlow.setTint(0xfef08a);
      dGlow.setScale(1.8, 1.2);
      dGlow.setAlpha(0);
      dGlow.setBlendMode(Phaser.BlendModes.ADD);
      dGlow.setDepth(10000);
      this.buildingGlows.push(dGlow);

      // Razor-sharp building title above roof (uses displayHeight for 2x HD sprites!)
      const spriteTopY = by - sprite.displayHeight;
      const floorBadge = b.floors && b.floors > 1 ? ` · ${b.floors}F` : "";
      const label = this.add.text(
        bx,
        spriteTopY - 4,
        `${b.label}${floorBadge}`,
        crispLabel("rgba(15, 23, 42, 0.92)", "#f8fafc", "8.5px")
      );
      label.setOrigin(0.5, 1);
      label.setDepth(900);

      // Floating "Press E to Enter" / "Tap to Enter" badge right over the doorway
      const enterText = this.add.text(
        doorX,
        doorY - 12,
        this.isTouch ? "Tap to Enter" : "Press E to Enter",
        crispLabel(b.accent, "#0f172a", "7.5px")
      );
      enterText.setOrigin(0.5, 1);
      enterText.setVisible(false);
      enterText.setDepth(930);
      this.tweens.add({
        targets: enterText,
        y: enterText.y - 3,
        duration: 560,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.enterPrompts.set(b.zoneId, enterText);

      const marker = this.add.image(bx, spriteTopY - 24, "fx_marker").setScale(HD_DISPLAY_INV);
      marker.setDepth(910);
      this.tweens.add({
        targets: marker,
        y: marker.y - 4,
        duration: 620,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.questMarkers.set(b.zoneId, marker);
    }

    // Subtle Environmental Billboards (clean, concise, zero project-specific game names!)
    const billboards: { x: number; y: number; top: string; sub: string; color: string }[] = [
      { x: 22, y: 12, top: "SEPHORA · NOW", sub: "FULLSTACK AI", color: "#f472b6" },
      { x: 40, y: 12, top: "AI BUILDER", sub: "AGENTS · APPS", color: "#38bdf8" },
      { x: 49, y: 29, top: "ARCADE HALL", sub: "CLASSIC GAMES", color: "#ec4899" },
      { x: 21, y: 35, top: "DASHCLICKS", sub: "RAG 95% · 100K+", color: "#a78bfa" },
    ];
    billboards.forEach((bb) => {
      const bx = bb.x * TILE_SIZE + 8;
      const by = bb.y * TILE_SIZE + 10;
      this.add.image(bx, by, "prop_billboard").setScale(HD_DISPLAY_INV).setOrigin(0.5, 0.85).setDepth(by - 1);
      this.add.text(bx, by - 11, bb.top, crispLabel("rgba(15,23,42,0.0)", bb.color, "4.6px")).setOrigin(0.5).setDepth(900);
      this.add.text(bx, by - 5.5, bb.sub, crispLabel("rgba(15,23,42,0.0)", "#e2e8f0", "3.8px")).setOrigin(0.5).setDepth(900);
      // Mark billboard base solid so player cannot walk through it
      if (bb.y >= 0 && bb.y < this.mapData.rows && bb.x >= 0 && bb.x < this.mapData.cols) {
        this.mapData.solidGrid[bb.y][bb.x] = true;
      }
      this.solidBoxes.push({ cx: bx, cy: by - 4, hw: 18, hh: 6 });
    });

    // Subtle central plaza heritage caption cleanly centered in the open south promenade (above props!)
    this.add
      .text(32 * TILE_SIZE, 29.5 * TILE_SIZE, "Chittorgarh, India · Global Remote @ SEPHORA", crispLabel("rgba(15, 23, 42, 0.78)", "#e0f2fe", "6px"))
      .setOrigin(0.5)
      .setDepth(905);

    // Warm Golden-Hour diagonal sunbeam shafts across the fountain plaza (daylight only!)
    if (!this.isCompact) {
      [
        [27.5, 21.5, 1.35],
        [33.5, 22.8, 1.15],
        [38.5, 20.5, 1.0],
      ].forEach(([tx, ty, sc]) => {
        const beam = this.add
          .image(tx * TILE_SIZE, ty * TILE_SIZE, "fx_sunbeam")
          .setScale(sc)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.52)
          .setDepth(995);
        this.sunbeams.push(beam);
      });
    }

    // Drifting soft cloud shadows (capped lower on mobile!)
    const cloudCount = this.isCompact ? 2 : 4;
    for (let i = 0; i < cloudCount; i++) {
      const cImg = this.add.image(
        Math.random() * MAP_COLS * TILE_SIZE,
        (6 + i * 11) * TILE_SIZE,
        "fx_cloud_shadow"
      );
      cImg.setScale(2.8 + (i % 2) * 0.7);
      cImg.setDepth(990);
      this.clouds.push({ img: cImg, speed: 9 + i * 3 });
    }

    // City Props (trees, benches, lamps, flower planters, parked bikes & parked cars!)
    for (const p of this.mapData.props) {
      const px = p.tileX * TILE_SIZE + TILE_SIZE / 2;
      const py = p.tileY * TILE_SIZE + TILE_SIZE - 1;
      const texKey =
        p.kind === "traffic"
          ? "prop_traffic_2"
          : p.kind.startsWith("parked_")
          ? p.kind.replace("parked_", "car_")
          : `prop_${p.kind}`;
      const isPixelProp = p.kind === "boat" || p.kind === "lilypad";
      const img = this.add.image(px, py, texKey).setScale(isPixelProp ? 1 : HD_DISPLAY_INV);
      img.setOrigin(0.5, 1);
      if (p.flipX) img.setFlipX(true);
      img.setDepth(
        p.kind === "bikerack" || p.kind === "lilypad" || p.kind === "boat"
          ? 3
          : py
      );

      // Register real-life solid pixel footprints for wide opaque props (parked cars, market stalls, benches!)
      if (p.kind.startsWith("parked_")) {
        const hw = p.kind === "parked_van" ? 15.5 : p.kind === "parked_suv" ? 14 : 13;
        this.solidBoxes.push({ cx: px, cy: py - 5, hw, hh: 6.5 });
      } else if (p.kind === "stall_amber" || p.kind === "stall_blue") {
        this.solidBoxes.push({ cx: px, cy: py - 6, hw: 12.5, hh: 7.5 });
      } else if (p.kind === "bench") {
        this.solidBoxes.push({ cx: px, cy: py - 4, hw: 9.5, hh: 5 });
      }

      // Gentle bobbing motion on moored waterfront rowboats!
      if (p.kind === "boat") {
        this.tweens.add({
          targets: img,
          y: py + 2,
          duration: 1800 + Math.random() * 500,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }

      if (p.kind === "traffic") {
        this.trafficSprites.push(img);
      }

      if (p.kind === "server") {
        const led = this.add.rectangle(px - 2, py - 10, 2, 2, 0x38bdf8, 1).setDepth(py + 2);
        this.ledDots.push(led);
      }

      if (p.kind === "lamp") {
        const glow = this.add.image(px + 1, py - 21, "fx_glow");
        glow.setTint(0xfde68a);
        glow.setScale(2.4);
        glow.setAlpha(0.1);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setDepth(10000);
        this.lanternGlows.push(glow);
      }
    }
  }

  private buildAmbientEntities() {
    // NPC Guides — varied mix of hand-colored Humans & distinct Robots!
    for (const def of NPCS) {
      const nx = def.tileX * TILE_SIZE + TILE_SIZE / 2;
      const ny = def.tileY * TILE_SIZE + TILE_SIZE;
      const spriteBase = getNpcSpriteBase(def.id);
      const sprite = this.add.sprite(nx, ny, `${spriteBase}_0`).setScale(HD_DISPLAY_INV);
      sprite.setOrigin(0.5, 0.9);
      sprite.setDepth(ny);
      // Treat outdoor NPCs as real solid bodies (cannot walk straight through them!)
      if (def.tileY >= 0 && def.tileY < this.mapData.rows && def.tileX >= 0 && def.tileX < this.mapData.cols) {
        this.mapData.solidGrid[def.tileY][def.tileX] = true;
      }

      const nLabel = this.add.text(nx, ny - 23, def.name, {
        fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
        fontSize: "7px",
        fontStyle: "bold",
        color: "#f8fafc",
        backgroundColor: "rgba(15,23,42,0.92)",
        padding: { x: 4, y: 1.5 },
        resolution: 3,
      });
      nLabel.setOrigin(0.5, 1);
      nLabel.setDepth(900);

      // Subtle interactive floor ring under every outdoor NPC
      this.add
        .circle(nx, ny - 1, 9, Phaser.Display.Color.HexStringToColor(def.color).color, 0.22)
        .setStrokeStyle(1, Phaser.Display.Color.HexStringToColor(def.color).color, 0.85)
        .setDepth(2);

      // Floating "Press E · Talk" / "Tap · Talk" badge above outdoor NPC when player approaches!
      const npcPrompt = this.add.text(nx, ny - 37, this.isTouch ? "Tap · Talk" : "Press E · Talk", {
        fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
        fontSize: "7px",
        fontStyle: "bold",
        color: "#0f172a",
        backgroundColor: def.accent,
        padding: { x: 4.5, y: 2 },
        resolution: 3,
      });
      npcPrompt.setOrigin(0.5, 1);
      npcPrompt.setVisible(false);
      npcPrompt.setDepth(935);
      this.tweens.add({
        targets: npcPrompt,
        y: npcPrompt.y - 3,
        duration: 540,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.npcPrompts.set(def.id, npcPrompt);

      this.tweens.add({
        targets: sprite,
        y: ny - 2,
        duration: 750 + Math.random() * 250,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      this.npcSprites.push({ def, sprite, spriteBase });
    }

    // Wandering Ambient Pedestrians & Animals strolling around the Central Fountain Plaza!
    const walkerSpecs: { base: string; nodeIdx: number; speed: number; isAnimal?: boolean }[] = [
      { base: "npc_human_2", nodeIdx: 0, speed: 24 },
      { base: "npc_human_3", nodeIdx: 2, speed: 22 },
      { base: "animal_dog", nodeIdx: 1, speed: 30, isAnimal: true },
      { base: "animal_cat", nodeIdx: 3, speed: 18, isAnimal: true },
    ];
    if (!this.isCompact) {
      walkerSpecs.push({ base: "npc_human_4", nodeIdx: 5, speed: 21 });
    }
    for (const w of walkerSpecs) {
      const startNode = this.mapData.wanderNodes[w.nodeIdx % this.mapData.wanderNodes.length];
      const sx = startNode.x * TILE_SIZE + TILE_SIZE / 2;
      const sy = startNode.y * TILE_SIZE + TILE_SIZE / 2;
      const sp = this.add.sprite(sx, sy, `${w.base}_0`).setScale(HD_DISPLAY_INV);
      sp.setOrigin(0.5, 0.85);
      sp.setDepth(sy);
      this.walkers.push({
        sprite: sp,
        spriteBase: w.base,
        speed: w.speed,
        nodeIdx: (w.nodeIdx + 1) % this.mapData.wanderNodes.length,
        waitTimer: Math.random() * 1.4,
        isAnimal: w.isAnimal,
      });
    }

    // Express Metro Train on East track
    const tx = this.mapData.railTrackX * TILE_SIZE + TILE_SIZE / 2;
    for (let i = 0; i < 3; i++) {
      const car = this.add.sprite(tx, -i * 30, "sprite_train").setScale(HD_DISPLAY_INV);
      car.setDepth(600);
      this.trainCars.push(car);
    }

    // Lively varied city vehicles on North (15.5) & South (31.5) boulevards!
    const carSpecs: { row: number; x: number; speed: number; dir: 1 | -1; texture: string; halfW: number }[] = [
      { row: 15.6, x: 10, speed: 56, dir: 1, texture: "car_taxi", halfW: 13 },
      { row: 16.4, x: 46, speed: 50, dir: -1, texture: "car_ev", halfW: 13 },
      { row: 15.6, x: 36, speed: 44, dir: 1, texture: "car_van", halfW: 15 },
      { row: 31.6, x: 24, speed: 52, dir: 1, texture: "car_suv", halfW: 14 },
      { row: 32.4, x: 52, speed: 58, dir: -1, texture: "car_sedan", halfW: 13 },
    ];
    carSpecs.forEach((spec) => {
      const s = this.add.sprite(spec.x * TILE_SIZE, spec.row * TILE_SIZE, spec.texture).setScale(HD_DISPLAY_INV);
      s.setFlipX(spec.dir === -1);
      s.setDepth(spec.row * TILE_SIZE);
      const brakeGlow = this.add.rectangle(
        spec.x * TILE_SIZE + (spec.dir === 1 ? -spec.halfW : spec.halfW),
        spec.row * TILE_SIZE,
        3,
        6,
        0xef4444,
        0
      );
      brakeGlow.setDepth(spec.row * TILE_SIZE + 1);
      const headlight = this.add.image(
        spec.x * TILE_SIZE + (spec.dir === 1 ? spec.halfW + 10 : -(spec.halfW + 10)),
        spec.row * TILE_SIZE,
        "fx_glow"
      );
      headlight.setTint(0xfef08a);
      headlight.setScale(1.4, 0.7);
      headlight.setAlpha(0);
      headlight.setBlendMode(Phaser.BlendModes.ADD);
      headlight.setDepth(10000);
      this.cars.push({
        sprite: s,
        brakeGlow,
        headlight,
        speed: spec.speed,
        currentSpeed: spec.speed,
        dir: spec.dir,
        halfW: spec.halfW,
      });
    });

    // Park birds hopping around the Central Fountain Plaza
    [
      [27, 25],
      [36, 22],
      [30, 28],
      [34, 19],
    ].forEach(([c, r]) => {
      const bx = c * TILE_SIZE + TILE_SIZE / 2;
      const by = r * TILE_SIZE + TILE_SIZE / 2;
      const b = this.add.sprite(bx, by, "sprite_bird_0").setScale(HD_DISPLAY_INV);
      b.setDepth(by);
      this.birds.push({ sprite: b, vx: 0, vy: 0, homeX: bx, homeY: by, hopTimer: Math.random() * 2 });
    });

    // Ambient fountain mist/blossom sparkles (capped for low-memory mobile!)
    const petalCount = this.isCompact ? 5 : 10;
    const colors = [0xbae6fd, 0x38bdf8, 0xfbbf24, 0xffffff];
    for (let i = 0; i < petalCount; i++) {
      const r = this.add.rectangle(
        26 * TILE_SIZE + Math.random() * 190,
        19 * TILE_SIZE + Math.random() * 150,
        2,
        2,
        colors[i % colors.length],
        0.55
      );
      r.setDepth(950);
      this.petals.push({
        rect: r,
        vx: 5 + Math.random() * 6,
        vy: 3 + Math.random() * 5,
        life: 2.5 + Math.random() * 3.5,
      });
    }
  }

  private setupInputs() {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
    this.keyShift = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.keyE.on("down", () => this.tryInteract());
    this.keySpace.on("down", () => this.tryInteract());

    ZONES.forEach((zone) => {
      const code = Phaser.Input.Keyboard.KeyCodes[
        (["ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT"][
          Number(zone.hotkey)
        ] || "ZERO") as keyof typeof Phaser.Input.Keyboard.KeyCodes
      ];
      this.input.keyboard?.addKey(code).on("down", () => {
        const active = document.activeElement;
        if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;
        if (!this.pausedByModal) this.teleportToZone(zone.id);
      });
    });

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.pausedByModal) return;
      if (pointer.event && pointer.event.target !== this.game.canvas) return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const targetTileX = Math.floor(worldPt.x / TILE_SIZE);
      const targetTileY = Math.floor(worldPt.y / TILE_SIZE);

      const clickedBuilding = this.mapData.buildings.find(
        (b) =>
          targetTileX >= b.tileX &&
          targetTileX < b.tileX + b.w &&
          targetTileY >= b.tileY &&
          targetTileY < b.tileY + b.h
      );

      let goal: GridPoint = { x: targetTileX, y: targetTileY };
      this.pendingInteractAfterWalk = null;

      if (clickedBuilding) {
        goal = { x: clickedBuilding.doorX, y: clickedBuilding.doorY };
        // Only auto-enter if player is already standing right at the doorway; otherwise walk up & show "Press E to Enter"
        const alreadyAtDoor =
          Math.abs(this.playerX / TILE_SIZE - (clickedBuilding.doorX + 0.5)) < 1.35 &&
          Math.abs(this.playerY / TILE_SIZE - (clickedBuilding.doorY + 0.5)) < 1.45;
        if (alreadyAtDoor) {
          this.enterBuilding(clickedBuilding.zoneId);
          return;
        }
      } else {
        const clickedNpc = NPCS.find(
          (n) => Math.hypot(n.tileX + 0.5 - targetTileX, n.tileY + 0.5 - targetTileY) <= 1.75
        );
        if (clickedNpc) {
          goal = { x: clickedNpc.tileX, y: clickedNpc.tileY + 1 };
          this.pendingInteractAfterWalk = {
            kind: "npc",
            id: clickedNpc.id,
            label: `Talk to ${clickedNpc.name}`,
            npc: clickedNpc,
          };
        }
      }

      const start: GridPoint = {
        x: Math.floor(this.playerX / TILE_SIZE),
        y: Math.floor(this.playerY / TILE_SIZE),
      };
      this.movePath = findPath(start, goal, this.mapData.cols, this.mapData.rows, (tx, ty) =>
        this.isTileWalkable(tx, ty)
      );

      if (this.movePath.length > 0) {
        const last = this.movePath[this.movePath.length - 1];
        this.pathMarker.setPosition(
          last.x * TILE_SIZE + TILE_SIZE / 2,
          last.y * TILE_SIZE + TILE_SIZE / 2
        );
        this.pathMarker.setVisible(true);
        retroAudio.click();
      }
    });
  }

  private setupEventBridge() {
    this.unsubs.push(
      eventBus.on("world:teleport", (zoneId) => this.teleportToZone(zoneId)),
      eventBus.on("world:enterBuilding", (zoneId) => this.enterBuilding(zoneId)),
      eventBus.on("world:setTheme", (theme) => this.applyTheme(theme)),
      eventBus.on("world:triggerInteract", () => this.tryInteract()),
      eventBus.on("world:setJoystick", (vec) => {
        this.joystickVec = vec;
        if (Math.hypot(vec.x, vec.y) > 0.15) {
          this.movePath = [];
          this.pendingInteractAfterWalk = null;
          this.pathMarker.setVisible(false);
        }
      }),
      eventBus.on("world:setSprint", (active) => {
        this.mobileSprint = active;
      }),
      eventBus.on("world:pause", (paused) => {
        this.pausedByModal = paused;
      }),
      eventBus.on("world:toggleHints", (show) => {
        this.questMarkers.forEach((m, zId) => {
          m.setVisible(show && !this.visitedZones.has(zId));
        });
      })
    );
  }

  private updateCameraZoom() {
    const w = this.scale.width;
    const h = this.scale.height;
    this.isTouch = isCompactOrTouch();
    let zoom = 3;
    if (w < 480) zoom = 2.05;
    else if (w < 768) zoom = 2.35;
    else if (h < 500) zoom = 2.0;
    else if (w < 1100) zoom = 2.65;
    else zoom = 3.05;
    this.cameras.main.setZoom(zoom);
    if (this.vignetteOverlay) {
      this.vignetteOverlay.setPosition(w / 2, h / 2);
      this.vignetteOverlay.setDisplaySize(w * 1.15, h * 1.15);
    }
    if (this.player) {
      this.cameras.main.centerOn(this.player.x, this.player.y);
    }
  }

  private applyTheme(theme: ThemeMode) {
    this.currentTheme = theme;
    if (theme === "light") {
      // Crisp neutral-cool daylight so concrete cityscape reads cleanly (never muddy/brown!)
      this.themeOverlay.setFillStyle(0xe0f2fe, 0.025);
      if (this.vignetteOverlay) this.vignetteOverlay.setAlpha(0.28);
      this.sunbeams.forEach((b) => b.setAlpha(0.42));
      this.lanternGlows.forEach((g) => g.setAlpha(0.12));
      this.buildingGlows.forEach((g) => g.setAlpha(0));
      this.cameras.main.setBackgroundColor("#166294");
    } else {
      // Velvety neon-noir twilight where streetlamps, windows & fountain truly glow!
      this.themeOverlay.setFillStyle(0x0b1026, 0.48);
      if (this.vignetteOverlay) this.vignetteOverlay.setAlpha(0.62);
      this.sunbeams.forEach((b) => b.setAlpha(0));
      this.lanternGlows.forEach((g) => g.setAlpha(0.95));
      this.buildingGlows.forEach((g) => g.setAlpha(0.38));
      this.cameras.main.setBackgroundColor("#070b1a");
    }
  }

  private teleportToZone(zoneId: ZoneId) {
    const zone = ZONE_MAP[zoneId];
    this.movePath = [];
    this.pendingInteractAfterWalk = null;
    this.pathMarker.setVisible(false);

    this.cameras.main.fadeOut(140, 12, 16, 28);
    this.time.delayedCall(140, () => {
      this.playerX = zone.spawnTile.x * TILE_SIZE + TILE_SIZE / 2;
      this.playerY = zone.spawnTile.y * TILE_SIZE + TILE_SIZE / 2;
      this.player.setPosition(this.playerX, this.playerY);
      this.facing = "down";
      this.player.setTexture("player_down_0");
      this.checkZoneEntry();
      this.cameras.main.fadeIn(180, 12, 16, 28);
      retroAudio.warp();
      eventBus.emit("player:moved", {
        tileX: zone.spawnTile.x,
        tileY: zone.spawnTile.y,
        facing: this.facing,
      });
    });
  }

  private isTileWalkable(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.mapData.cols || ty >= this.mapData.rows) return false;
    return !this.mapData.solidGrid[ty][tx];
  }

  private isInsideFountain(wx: number, wy: number, pad = 0): boolean {
    const f = this.mapData.fountain;
    const fx = f.centerTileX * TILE_SIZE;
    const fy = f.centerTileY * TILE_SIZE;
    const rx = 43 + pad;
    const ry = 32 + pad;
    const nx = (wx - fx) / rx;
    const ny = (wy - fy) / ry;
    return nx * nx + ny * ny < 1;
  }

  private canOccupy(wx: number, wy: number): boolean {
    const r = 5.4;
    // 1. Check full body footprint + center against solidGrid (walls, buildings, fountain, planters, lamps, NPCs, props)
    const checks = [
      [wx, wy - 2],
      [wx - r, wy - 6],
      [wx + r, wy - 6],
      [wx - r, wy + 2],
      [wx + r, wy + 2],
    ];
    const tilesClear = checks.every(([x, y]) =>
      this.isTileWalkable(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE))
    );
    if (!tilesClear) return false;

    // 2. Exact elliptical barrier matching the Central Fountain's carved concrete rim
    if (this.isInsideFountain(wx, wy - 2, 5)) {
      const curDist = Math.hypot(
        (this.playerX - this.mapData.fountain.centerTileX * TILE_SIZE) / 48,
        (this.playerY - 2 - this.mapData.fountain.centerTileY * TILE_SIZE) / 37
      );
      const newDist = Math.hypot(
        (wx - this.mapData.fountain.centerTileX * TILE_SIZE) / 48,
        (wy - 2 - this.mapData.fountain.centerTileY * TILE_SIZE) / 37
      );
      if (newDist <= curDist) return false;
    }

    // 3. Exact opaque pixel AABB collision for all 8 building facades
    for (const b of this.mapData.buildings) {
      const minX = b.tileX * TILE_SIZE - r;
      const maxX = (b.tileX + b.w) * TILE_SIZE + r;
      const minY = b.tileY * TILE_SIZE - 2;
      const maxY = (b.tileY + b.h) * TILE_SIZE + 5;
      if (wx > minX && wx < maxX && wy > minY && wy < maxY) {
        return false;
      }
    }

    // 4. Exact opaque pixel AABB collision for wide props (parked cars, stalls, benches, billboards)
    for (const box of this.solidBoxes) {
      const dxNew = Math.abs(wx - box.cx);
      const dyNew = Math.abs(wy - box.cy);
      if (dxNew < box.hw + r * 0.8 && dyNew < box.hh + 3.5) {
        const curDist = Math.hypot(this.playerX - box.cx, this.playerY - box.cy);
        const newDist = Math.hypot(dxNew, dyNew);
        if (newDist <= curDist) return false;
      }
    }

    // 5. Smart moving-car collision — prevents overlapping cars, always allows moving away!
    for (const car of this.cars) {
      const dxNew = Math.abs(wx - car.sprite.x);
      const dyNew = Math.abs(wy - car.sprite.y);
      if (dxNew < car.halfW + 3.5 && dyNew < 7.5) {
        const dxCur = Math.abs(this.playerX - car.sprite.x);
        const dyCur = Math.abs(this.playerY - car.sprite.y);
        const curDist = Math.hypot(dxCur, dyCur);
        const newDist = Math.hypot(dxNew, dyNew);
        if (newDist <= curDist) {
          return false;
        }
      }
    }
    return true;
  }

  private enterBuilding(zoneId: ZoneId) {
    retroAudio.warp();
    this.cameras.main.fadeOut(140, 12, 16, 28);
    this.time.delayedCall(140, () => {
      this.scene.start("InteriorScene", { zoneId });
    });
  }

  private tryInteract() {
    if (this.pausedByModal) return;
    const near = this.findNearestInteractable();
    if (!near) return;
    if (near.kind === "zone" && near.zoneId) {
      this.enterBuilding(near.zoneId);
      return;
    }
    retroAudio.interact();
    eventBus.emit("interact:triggered", near);
  }

  private findNearestInteractable(): InteractablePayload | null {
    const pTileX = this.playerX / TILE_SIZE;
    const pTileY = this.playerY / TILE_SIZE;

    for (const b of this.mapData.buildings) {
      // Only allow entering right in front of the glowing doorway (prevents entering from walls/sides!)
      const doorCenterX = b.doorX + 0.5;
      const doorCenterY = b.doorY + 0.5;
      if (Math.abs(pTileX - doorCenterX) < 1.25 && Math.abs(pTileY - doorCenterY) < 1.35) {
        const zone = ZONE_MAP[b.zoneId];
        const label = formatActionPrompt(`Press E to enter ${b.label}`, this.isTouch);
        return { kind: "zone", id: zone.id, label, zoneId: zone.id };
      }
    }

    for (const n of NPCS) {
      if (Math.hypot(n.tileX + 0.5 - pTileX, n.tileY + 0.5 - pTileY) < 2.2) {
        return { kind: "npc", id: n.id, label: `Talk to ${n.name}`, npc: n };
      }
    }

    return null;
  }

  private checkZoneEntry() {
    const tx = this.playerX / TILE_SIZE;
    const ty = this.playerY / TILE_SIZE;
    let found: ZoneId = "hub";

    for (const z of ZONES) {
      if (z.id === "hub") continue;
      const { x, y, w, h } = z.bounds;
      if (tx >= x && tx <= x + w && ty >= y && ty <= y + h) {
        found = z.id;
        break;
      }
    }

    if (found !== this.activeZoneId) {
      this.activeZoneId = found;
      const isNew = found !== "hub" && !this.visitedZones.has(found);
      if (found !== "hub") {
        this.visitedZones.add(found);
        const marker = this.questMarkers.get(found);
        if (marker) marker.setVisible(false);
      }
      if (isNew) retroAudio.discover();
      eventBus.emit("zone:entered", found);
    }
  }

  update(_time: number, deltaMs: number) {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.updateAmbientAnimations(dt);
    if (this.pausedByModal) return;

    let vx = 0;
    let vy = 0;

    if (this.cursors) {
      if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;
    }

    if (vx !== 0 || vy !== 0) {
      this.movePath = [];
      this.pendingInteractAfterWalk = null;
      this.pathMarker.setVisible(false);
    } else if (Math.hypot(this.joystickVec.x, this.joystickVec.y) > 0.14) {
      vx = this.joystickVec.x;
      vy = this.joystickVec.y;
    } else if (this.movePath.length > 0) {
      const next = this.movePath[0];
      const tx = next.x * TILE_SIZE + TILE_SIZE / 2;
      const ty = next.y * TILE_SIZE + TILE_SIZE / 2;
      const dx = tx - this.playerX;
      const dy = ty - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        this.movePath.shift();
        if (this.movePath.length === 0) {
          this.pathMarker.setVisible(false);
          if (this.pendingInteractAfterWalk) {
            const p = this.pendingInteractAfterWalk;
            this.pendingInteractAfterWalk = null;
            if (p.kind === "zone" && p.zoneId) {
              this.enterBuilding(p.zoneId);
              return;
            }
            retroAudio.interact();
            eventBus.emit("interact:triggered", p);
          }
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    const moving = Math.hypot(vx, vy) > 0.05;
    if (moving) {
      const mag = Math.hypot(vx, vy);
      if (mag > 1) {
        vx /= mag;
        vy /= mag;
      }

      const sprinting = (this.keyShift?.isDown ?? false) || this.mobileSprint;
      const chaiBoost = Date.now() < this.chaiBoostUntil ? CHAI_MULT : 1;
      const speed = BASE_SPEED * (sprinting ? SPRINT_MULT : 1) * chaiBoost;

      const nextX = this.playerX + vx * speed * dt;
      const nextY = this.playerY + vy * speed * dt;
      if (this.canOccupy(nextX, this.playerY)) this.playerX = nextX;
      if (this.canOccupy(this.playerX, nextY)) this.playerY = nextY;

      this.player.setPosition(this.playerX, this.playerY);
      this.player.setDepth(this.playerY);

      if (Math.abs(vx) > Math.abs(vy)) this.facing = vx > 0 ? "right" : "left";
      else this.facing = vy > 0 ? "down" : "up";

      this.walkAnimTimer += dt * (sprinting ? 1.4 : 1);
      if (this.walkAnimTimer > 0.12) {
        this.walkAnimTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 4;
      }

      this.stepSoundTimer += dt;
      if (this.stepSoundTimer > (sprinting ? 0.19 : 0.28)) {
        this.stepSoundTimer = 0;
        retroAudio.step();
      }

      this.dustTimer += dt;
      if (this.dustTimer > (sprinting || chaiBoost > 1 ? 0.08 : 0.18)) {
        this.dustTimer = 0;
        const color = chaiBoost > 1 ? 0xfbbf24 : 0xe2e8f0;
        const dust = this.add.circle(this.playerX, this.playerY + 1, 2, color, 0.7);
        dust.setDepth(this.playerY - 1);
        this.tweens.add({
          targets: dust,
          alpha: 0,
          scale: 2.2,
          y: dust.y - 3,
          duration: 320,
          onComplete: () => dust.destroy(),
        });
      }

      this.checkZoneEntry();
      // Keep clean city plaza (no bugs to squash!)
    } else {
      this.walkFrame = 0;
    }

    this.player.setTexture(`player_${this.facing}_${this.walkFrame}`);
    const heroScale = HD_DISPLAY_INV * 1.14;
    // Subtle organic idle breathing motion so the hero feels genuinely alive!
    if (!moving) {
      const breath = 1 + Math.sin(this.time.now * 0.0042) * 0.028;
      this.player.setScale(heroScale * (1 - (breath - 1) * 0.4), heroScale * breath);
    } else {
      this.player.setScale(heroScale);
    }

    // Keep MC locator ring & floating chevron anchored smoothly!
    const bobArrow = Math.sin(this.time.now * 0.006) * 1.6;
    this.heroRing.setPosition(this.playerX, this.playerY + 1);
    this.heroRing.setDepth(this.playerY - 2);
    this.heroArrow.setPosition(this.playerX, this.playerY - 31 + bobArrow);

    // Update golden Chai Boost ring around player feet
    const chaiActive = Date.now() < this.chaiBoostUntil;
    this.chaiAura.setVisible(chaiActive);
    if (chaiActive) {
      this.chaiAura.setPosition(this.playerX, this.playerY + 1);
      this.chaiAura.setDepth(this.playerY - 1);
      this.chaiAura.setScale(1 + Math.sin(this.time.now * 0.01) * 0.14);
    }

    this.posEmitTimer += dt;
    if (this.posEmitTimer > 0.1) {
      this.posEmitTimer = 0;
      eventBus.emit("player:moved", {
        tileX: this.playerX / TILE_SIZE,
        tileY: this.playerY / TILE_SIZE,
        facing: this.facing,
      });
    }

    const near = this.findNearestInteractable();
    // Show diegetic "Press E to Enter" directly above the closest building doorway
    this.enterPrompts.forEach((txt, zId) => {
      txt.setVisible(near?.kind === "zone" && near.zoneId === zId);
    });
    // Show diegetic "Press E · Talk" directly above the closest outdoor NPC!
    this.npcPrompts.forEach((txt, npcId) => {
      txt.setVisible(near?.kind === "npc" && near.id === npcId);
    });
    const nearKey = near ? `${near.kind}:${near.id}` : "";
    if (nearKey !== this.lastInteractKey) {
      this.lastInteractKey = nearKey;
      eventBus.emit("interact:available", near);
    }
  }

  private updateAmbientAnimations(dt: number) {
    this.animTick++;
    const view = this.cameras.main.worldView;
    const isNearView = (x: number, y: number, pad = 90) =>
      x >= view.x - pad &&
      x <= view.x + view.width + pad &&
      y >= view.y - pad &&
      y <= view.y + view.height + pad;

    // Animated 4-frame Central Fountain (culled when off-screen!)
    if (this.fountainSprite && isNearView(this.fountainSprite.x, this.fountainSprite.y, 120)) {
      this.fountainTimer += dt;
      if (this.fountainTimer > 0.22) {
        this.fountainTimer = 0;
        this.fountainFrame = (this.fountainFrame + 1) % 4;
        this.fountainSprite.setTexture(`city_fountain_${this.fountainFrame}`);
      }
    }

    // Smooth 4-frame 16-bit pixel water wave animation (culled when off-screen!)
    this.waterWaveTimer += dt;
    if (this.waterWaveTimer > 0.28) {
      this.waterWaveTimer = 0;
      this.waterWaveFrame = (this.waterWaveFrame + 1) % 4;
      for (const ws of this.waterSprites) {
        if (isNearView(ws.x, ws.y, 40)) {
          ws.setTexture(`tile_water_${this.waterWaveFrame}`);
        }
      }
    }

    this.waterTimer += dt;
    if (this.waterTimer > 0.52) {
      this.waterTimer = 0;
      this.waterFrame = 1 - this.waterFrame;
      this.npcSprites.forEach((n) => {
        if (isNearView(n.sprite.x, n.sprite.y, 60)) {
          n.sprite.setTexture(`${n.spriteBase}_${this.waterFrame}`);
        }
      });
      this.walkers.forEach((w) => {
        if (isNearView(w.sprite.x, w.sprite.y, 60)) {
          w.sprite.setTexture(`${w.spriteBase}_${this.waterFrame}`);
        }
      });
      this.birds.forEach((b) => {
        if (isNearView(b.sprite.x, b.sprite.y, 60)) {
          b.sprite.setTexture(`sprite_bird_${this.waterFrame}`);
        }
      });
    }

    // Cycle city traffic lights (culled when off-screen!)
    this.trafficTimer += dt;
    if (this.trafficTimer > 2.2) {
      this.trafficTimer = 0;
      this.trafficFrame = (this.trafficFrame + 1) % 3;
      this.trafficSprites.forEach((ts) => {
        if (isNearView(ts.x, ts.y, 60)) ts.setTexture(`prop_traffic_${this.trafficFrame}`);
      });
    }

    // Wandering Human Pedestrians & Animals strolling around the Central Fountain!
    for (const w of this.walkers) {
      w.waitTimer -= dt;
      if (w.waitTimer > 0) continue;
      const target = this.mapData.wanderNodes[w.nodeIdx];
      const tx = target.x * TILE_SIZE + TILE_SIZE / 2;
      const ty = target.y * TILE_SIZE + TILE_SIZE / 2;
      const dx = tx - w.sprite.x;
      const dy = ty - w.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        w.nodeIdx = (w.nodeIdx + 1) % this.mapData.wanderNodes.length;
        w.waitTimer = w.isAnimal ? 0.8 + Math.random() * 1.8 : 0.4 + Math.random() * 1.0;
      } else {
        w.sprite.x += (dx / dist) * w.speed * dt;
        w.sprite.y += (dy / dist) * w.speed * dt;
        w.sprite.setFlipX(dx < -0.5);
        w.sprite.setDepth(w.sprite.y);
      }
    }

    // East Express Metro loop
    this.trainY += 126 * dt;
    if (this.trainY > MAP_ROWS * TILE_SIZE + 90) this.trainY = -120;
    this.trainCars.forEach((car, i) => {
      car.y = this.trainY - i * 31;
    });

    // Moving city vehicles — smartly stop for player & each other!
    for (const car of this.cars) {
      const cx = car.sprite.x;
      const cy = car.sprite.y;
      const dxAhead = (this.playerX - cx) * car.dir;
      const dyLane = Math.abs(this.playerY - cy);

      const playerBlocking = dxAhead > 8 && dxAhead < 48 && dyLane < 14;
      const playerTooClose = Math.abs(this.playerX - cx) < 20 && dyLane < 10;

      const carAhead = this.cars.some((other) => {
        if (other === car || other.dir !== car.dir) return false;
        if (Math.abs(other.sprite.y - cy) > 8) return false;
        const ahead = (other.sprite.x - cx) * car.dir;
        return ahead > 0 && ahead < 44;
      });

      const shouldStop = playerBlocking || playerTooClose || carAhead;
      if (playerTooClose) {
        car.currentSpeed = 0;
      } else {
        const targetSpeed = shouldStop ? 0 : car.speed;
        const accel = shouldStop ? 320 : 95;
        if (car.currentSpeed > targetSpeed) {
          car.currentSpeed = Math.max(targetSpeed, car.currentSpeed - accel * dt);
        } else {
          car.currentSpeed = Math.min(targetSpeed, car.currentSpeed + accel * dt);
        }
      }

      car.sprite.x += car.currentSpeed * car.dir * dt;
      if (car.dir === 1 && car.sprite.x > 58 * TILE_SIZE) car.sprite.x = 3 * TILE_SIZE;
      if (car.dir === -1 && car.sprite.x < 3 * TILE_SIZE) car.sprite.x = 58 * TILE_SIZE;

      car.brakeGlow.setPosition(
        car.sprite.x + (car.dir === 1 ? -car.halfW : car.halfW),
        car.sprite.y
      );
      car.brakeGlow.setAlpha(shouldStop ? 0.9 : 0);
      car.headlight.setPosition(
        car.sprite.x + (car.dir === 1 ? car.halfW + 10 : -(car.halfW + 10)),
        car.sprite.y
      );
      car.headlight.setAlpha(this.currentTheme === "dark" && isNearView(cx, cy, 80) ? 0.65 : 0);
    }

    // Softly drifting city cloud shadows
    for (const cl of this.clouds) {
      cl.img.x += cl.speed * dt;
      if (cl.img.x > MAP_COLS * TILE_SIZE + 160) cl.img.x = -160;
    }

    // Distance-throttled LED blinking & park birds
    if (this.animTick % 2 === 0) {
      if (Math.random() < dt * 4) {
        this.ledDots.forEach((led) => {
          if (isNearView(led.x, led.y, 40) && Math.random() < 0.4) {
            led.setFillStyle(Math.random() < 0.5 ? 0x38bdf8 : Math.random() < 0.5 ? 0x22c55e : 0xf59e0b);
          }
        });
      }

      for (const bird of this.birds) {
        bird.hopTimer -= dt * 2;
        if (bird.hopTimer <= 0) {
          bird.hopTimer = 1.6 + Math.random() * 2.5;
          bird.vx = (Math.random() - 0.5) * 18;
          bird.vy = (Math.random() - 0.5) * 18;
        }
        const nextX = bird.sprite.x + bird.vx * dt * 2;
        const nextY = bird.sprite.y + bird.vy * dt * 2;
        if (
          Math.hypot(nextX - bird.homeX, nextY - bird.homeY) < 42 &&
          !this.isInsideFountain(nextX, nextY, 4)
        ) {
          bird.sprite.x = nextX;
          bird.sprite.y = nextY;
          bird.sprite.setFlipX(bird.vx < -0.5);
          bird.sprite.setDepth(nextY);
        }
        bird.vx *= 0.94;
        bird.vy *= 0.94;
      }
    }

    for (const p of this.petals) {
      p.rect.x += p.vx * dt;
      p.rect.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        p.rect.x = 26 * TILE_SIZE + Math.random() * 190;
        p.rect.y = 19 * TILE_SIZE + Math.random() * 150;
        p.life = 2.5 + Math.random() * 3.5;
      }
    }

    if (this.currentTheme === "dark") {
      const pulse = Math.sin(this.time.now * 0.004) * 0.05;
      this.lanternGlows.forEach((g) => {
        if (isNearView(g.x, g.y, 120)) g.setAlpha(0.84 + pulse);
      });
    }
  }
}
