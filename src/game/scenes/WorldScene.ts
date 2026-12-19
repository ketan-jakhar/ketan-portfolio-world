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
import { generateWorldTextures, getNpcSpriteBase } from "@/game/systems/textures";

const BASE_SPEED = 116;
const SPRINT_MULT = 1.62;
const CHAI_MULT = 1.42;

interface BugEntity {
  sprite: Phaser.GameObjects.Sprite;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
  alive: boolean;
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
  private trafficFrame = 0;
  private waterTimer = 0;
  private trafficTimer = 0;
  private enterPrompts: Map<ZoneId, Phaser.GameObjects.Text> = new Map();
  private npcPrompts: Map<string, Phaser.GameObjects.Text> = new Map();
  private npcSprites: { def: NpcDefinition; sprite: Phaser.GameObjects.Sprite; spriteBase: string }[] = [];
  private spawnZoneId: ZoneId | null = null;
  private questMarkers: Map<ZoneId, Phaser.GameObjects.Image> = new Map();
  private visitedZones: Set<ZoneId> = new Set();
  private bugs: BugEntity[] = [];
  private bugsSquashed = 0;
  private clouds: { img: Phaser.GameObjects.Image; speed: number }[] = [];
  private ledDots: Phaser.GameObjects.Rectangle[] = [];
  private buildingGlows: Phaser.GameObjects.Image[] = [];
  private chaiAura!: Phaser.GameObjects.Arc;
  private trainCars: Phaser.GameObjects.Sprite[] = [];
  private trainY = -80;
  private cars: CarEntity[] = [];
  private birds: { sprite: Phaser.GameObjects.Sprite; vx: number; vy: number; homeX: number; homeY: number; hopTimer: number }[] = [];
  private petals: BlossomParticle[] = [];
  private steamTimer = 0;

  private themeOverlay!: Phaser.GameObjects.Rectangle;
  private lanternGlows: Phaser.GameObjects.Image[] = [];
  private currentTheme: ThemeMode = "light";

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
    this.trainCars = [];
    this.cars = [];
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
    this.cameras.main.setBounds(0, 0, worldW, worldH);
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
    this.player = this.add.sprite(this.playerX, this.playerY, "player_down_0");
    this.player.setOrigin(0.5, 0.85);
    this.player.setDepth(this.playerY);

    // Subtle golden speed aura shown only while Chai Boost is active!
    this.chaiAura = this.add.circle(this.playerX, this.playerY + 1, 10, 0xfbbf24, 0.18);
    this.chaiAura.setStrokeStyle(1.5, 0xfbbf24, 0.9);
    this.chaiAura.setVisible(false);
    this.chaiAura.setDepth(this.playerY - 1);

    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.updateCameraZoom();

    this.themeOverlay = this.add.rectangle(0, 0, 4000, 4000, 0x090d1f, 0);
    this.themeOverlay.setScrollFactor(0);
    this.themeOverlay.setDepth(9999);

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
        else if (kind === "sidewalk") key = `tile_sidewalk_${(c + r) & 1}`;
        else if (kind === "plaza") key = `tile_plaza_${(c + r) & 1}`;
        else if (kind === "road_h") key = "tile_road_h";
        else if (kind === "road_v") key = "tile_road_v";
        else if (kind === "intersection") key = "tile_intersection";
        else if (kind === "crosswalk_h") key = "tile_crosswalk_h";
        else if (kind === "crosswalk_v") key = "tile_crosswalk_v";
        else if (kind === "tech") key = `tile_tech_${(c * 3 + r) % 2}`;
        else if (kind === "water") key = "tile_water_0";
        else if (kind === "bridge") key = "tile_bridge";
        else if (kind === "rail") key = "tile_rail";

        const img = this.add.image(x, y, key);
        img.setDepth(0);
        if (kind === "water") this.waterSprites.push(img);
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

    // City Buildings (all 7 have crisp titles + live "Press E to Enter" prompts!)
    for (const b of this.mapData.buildings) {
      const bx = (b.tileX + b.w / 2) * TILE_SIZE;
      const by = (b.tileY + b.h) * TILE_SIZE;
      const sprite = this.add.image(bx, by, b.textureKey);
      sprite.setOrigin(0.5, 1);
      // Keep south-facing building walls slightly behind the player standing right at the front door
      sprite.setDepth(b.zoneId === "contact" ? by - 2 : by - 12);

      // Glowing doorway entrance mat
      const doorX = b.doorX * TILE_SIZE + TILE_SIZE / 2;
      const doorY = b.doorY * TILE_SIZE + TILE_SIZE / 2;
      this.add
        .rectangle(
          doorX,
          doorY,
          TILE_SIZE * 1.5,
          TILE_SIZE * 0.72,
          Phaser.Display.Color.HexStringToColor(b.accent).color,
          0.55
        )
        .setStrokeStyle(1, 0xffffff, 0.85)
        .setDepth(2);

      // Warm/neon emissive window & sign glow activated in Dark/Night mode!
      const bGlow = this.add.image(bx, by - (b.h * TILE_SIZE) * 0.45, "fx_glow");
      bGlow.setTint(Phaser.Display.Color.HexStringToColor(b.accent).color);
      bGlow.setScale(b.w * 0.9, b.h * 0.72);
      bGlow.setAlpha(0);
      bGlow.setBlendMode(Phaser.BlendModes.ADD);
      bGlow.setDepth(10000);
      this.buildingGlows.push(bGlow);

      // Doorway warm lobby glow pool in Night mode
      const dGlow = this.add.image(doorX, doorY - 4, "fx_glow");
      dGlow.setTint(0xfef08a);
      dGlow.setScale(2.3, 1.5);
      dGlow.setAlpha(0);
      dGlow.setBlendMode(Phaser.BlendModes.ADD);
      dGlow.setDepth(10000);
      this.buildingGlows.push(dGlow);

      // Razor-sharp building title above roof (automatically rises above taller skyscrapers like WORK!)
      const spriteTopY = by - sprite.height;
      const label = this.add.text(bx, spriteTopY - 4, b.label, crispLabel("rgba(15, 23, 42, 0.92)", "#f8fafc", "9px"));
      label.setOrigin(0.5, 1);
      label.setDepth(900);

      // Floating "Press E to Enter" badge right over the doorway (shown clearly when close!)
      const enterText = this.add.text(doorX, doorY - 12, "Press E to Enter", crispLabel(b.accent, "#0f172a", "7.5px"));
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

      const marker = this.add.image(bx, spriteTopY - 24, "fx_marker");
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

    // Environmental Storytelling: Real Ketan Career Metric Billboards!
    const billboards: { x: number; y: number; top: string; sub: string; color: string }[] = [
      { x: 24, y: 14, top: "DASHCLICKS", sub: "RAG 95% · 100K+", color: "#a78bfa" },
      { x: 43, y: 14, top: "3 MINI GAMES", sub: "ARCADE HQ", color: "#ec4899" },
      { x: 24, y: 31, top: "AI BUILDER", sub: "AI AGENTS · APPS", color: "#38bdf8" },
      { x: 43, y: 31, top: "SEPHORA · NOW", sub: "FULLSTACK AI", color: "#f472b6" },
    ];
    billboards.forEach((bb) => {
      const bx = bb.x * TILE_SIZE + 8;
      const by = bb.y * TILE_SIZE + 10;
      this.add.image(bx, by, "prop_billboard").setOrigin(0.5, 0.85).setDepth(by - 1);
      this.add.text(bx, by - 11, bb.top, crispLabel("rgba(15,23,42,0.0)", bb.color, "4.6px")).setOrigin(0.5).setDepth(900);
      this.add.text(bx, by - 5.5, bb.sub, crispLabel("rgba(15,23,42,0.0)", "#e2e8f0", "3.8px")).setOrigin(0.5).setDepth(900);
    });

    // Outdoor Humming Server Racks with blinking LEDs outside Skills & Work!
    [
      [16, 8], [26, 9], [42, 8], [55, 8],
    ].forEach(([rx, ry]) => {
      const sx = rx * TILE_SIZE + 8;
      const sy = ry * TILE_SIZE + 12;
      this.add.image(sx, sy, "prop_server").setOrigin(0.5, 0.85).setDepth(sy);
      const led = this.add.rectangle(sx - 2, sy - 9, 2, 2, 0x38bdf8, 1).setDepth(sy + 2);
      this.ledDots.push(led);
    });

    // Cozy Bike Racks outside Education & Work
    this.add.image(15 * TILE_SIZE + 8, 25 * TILE_SIZE + 12, "prop_bikerack").setOrigin(0.5, 0.85).setDepth(25 * TILE_SIZE);
    this.add.image(5 * TILE_SIZE + 8, 12 * TILE_SIZE + 12, "prop_bikerack").setOrigin(0.5, 0.85).setDepth(12 * TILE_SIZE);

    // Subtle hometown heritage plaque near About Me HQ
    this.add
      .text(28.5 * TILE_SIZE, 27.1 * TILE_SIZE, "Chittorgarh · Global Remote · @ SEPHORA", crispLabel("rgba(15,23,42,0.8)", "#bae6fd", "6px"))
      .setOrigin(0.5)
      .setDepth(3);

    // Drifting soft cloud shadows for living atmosphere!
    for (let i = 0; i < 4; i++) {
      const cImg = this.add.image(
        Math.random() * MAP_COLS * TILE_SIZE,
        (6 + i * 11) * TILE_SIZE,
        "fx_cloud_shadow"
      );
      cImg.setScale(2.6 + (i % 2) * 0.8);
      cImg.setDepth(990);
      this.clouds.push({ img: cImg, speed: 9 + i * 3 });
    }

    // City Props
    for (const p of this.mapData.props) {
      const px = p.tileX * TILE_SIZE + TILE_SIZE / 2;
      const py = p.tileY * TILE_SIZE + TILE_SIZE - 1;
      const texKey = p.kind === "traffic" ? "prop_traffic_2" : `prop_${p.kind}`;
      const img = this.add.image(px, py, texKey);
      img.setOrigin(0.5, 1);
      img.setDepth(p.kind === "flower" ? 3 : py);

      if (p.kind === "traffic") {
        this.trafficSprites.push(img);
      }

      if (p.kind === "sign" && p.signText) {
        const st = this.add.text(px, py - 21, p.signText, {
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: "4.8px",
          fontStyle: "bold",
          color: "#ffffff",
          backgroundColor: "rgba(2,132,199,0.92)",
          padding: { x: 2.5, y: 1 },
        });
        st.setOrigin(0.5, 1);
        st.setDepth(890);
      }

      if (p.kind === "lamp") {
        const glow = this.add.image(px + 2, py - 20, "fx_glow");
        glow.setTint(0xfde68a);
        glow.setScale(3.1);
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
      const sprite = this.add.sprite(nx, ny, `${spriteBase}_0`);
      sprite.setOrigin(0.5, 0.9);
      sprite.setDepth(ny);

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

      // Floating "Press E · Talk" badge above outdoor NPC when player approaches!
      const npcPrompt = this.add.text(nx, ny - 37, "Press E · Talk", {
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

    // Runaway Jira Bugs near Sephora AI HQ
    for (const sp of this.mapData.bugSpawns) {
      const bx = sp.x * TILE_SIZE + TILE_SIZE / 2;
      const by = sp.y * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.sprite(bx, by, "sprite_bug");
      sprite.setDepth(by);
      this.bugs.push({
        sprite,
        homeX: bx,
        homeY: by,
        targetX: bx,
        targetY: by,
        waitTimer: Math.random() * 1.2,
        alive: true,
      });
    }

    // Kafka Express Metro Train on East track
    const tx = this.mapData.railTrackX * TILE_SIZE + TILE_SIZE / 2;
    for (let i = 0; i < 3; i++) {
      const car = this.add.sprite(tx, -i * 30, "sprite_train");
      car.setDepth(600);
      this.trainCars.push(car);
    }

    // Lively varied city vehicles on horizontal avenues (distinct hand-colored types!)
    const carSpecs: { row: number; x: number; speed: number; dir: 1 | -1; texture: string; halfW: number }[] = [
      { row: 15.6, x: 10, speed: 56, dir: 1, texture: "car_taxi", halfW: 13 },  // yellow taxi cab
      { row: 16.4, x: 46, speed: 50, dir: -1, texture: "car_ev", halfW: 13 },   // sleek cyan EV coupe
      { row: 15.6, x: 36, speed: 44, dir: 1, texture: "car_van", halfW: 15 },   // mint delivery van
      { row: 29.6, x: 24, speed: 52, dir: 1, texture: "car_suv", halfW: 14 },   // coral city SUV
      { row: 30.4, x: 52, speed: 60, dir: -1, texture: "car_sedan", halfW: 13 },// slate executive sedan
      { row: 30.4, x: 18, speed: 48, dir: -1, texture: "car_taxi", halfW: 13 }, // return yellow cab
    ];
    carSpecs.forEach((spec) => {
      const s = this.add.sprite(spec.x * TILE_SIZE, spec.row * TILE_SIZE, spec.texture);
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
      headlight.setScale(1.8, 0.9);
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

    // Park birds
    [
      [29, 27],
      [35, 22],
      [50, 35],
      [25, 19],
    ].forEach(([c, r]) => {
      const bx = c * TILE_SIZE + TILE_SIZE / 2;
      const by = r * TILE_SIZE + TILE_SIZE / 2;
      const b = this.add.sprite(bx, by, "sprite_bird");
      b.setDepth(by);
      this.birds.push({ sprite: b, vx: 0, vy: 0, homeX: bx, homeY: by, hopTimer: Math.random() * 2 });
    });

    // Light ambient park sparkles/blossoms
    const colors = [0x38bdf8, 0xfbbf24, 0xf472b6, 0xffffff];
    for (let i = 0; i < 14; i++) {
      const r = this.add.rectangle(
        23 * TILE_SIZE + Math.random() * 280,
        18 * TILE_SIZE + Math.random() * 200,
        2,
        2,
        colors[i % colors.length],
        0.6
      );
      r.setDepth(950);
      this.petals.push({
        rect: r,
        vx: 6 + Math.random() * 8,
        vy: 3 + Math.random() * 6,
        life: 3 + Math.random() * 4,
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
    let zoom = 3;
    if (w < 480) zoom = 2.05;
    else if (w < 768) zoom = 2.35;
    else if (h < 500) zoom = 2.0;
    else if (w < 1100) zoom = 2.65;
    else zoom = 3.05;
    this.cameras.main.setZoom(zoom);
    if (this.player) {
      this.cameras.main.centerOn(this.player.x, this.player.y);
    }
  }

  private applyTheme(theme: ThemeMode) {
    this.currentTheme = theme;
    if (theme === "light") {
      this.themeOverlay.setFillStyle(0xffffff, 0);
      this.lanternGlows.forEach((g) => g.setAlpha(0.08));
      this.buildingGlows.forEach((g) => g.setAlpha(0));
      this.cameras.main.setBackgroundColor("#0ea5e9");
    } else {
      this.themeOverlay.setFillStyle(0x090d1f, 0.54);
      this.lanternGlows.forEach((g) => g.setAlpha(0.92));
      this.buildingGlows.forEach((g) => g.setAlpha(0.32));
      this.cameras.main.setBackgroundColor("#090d1f");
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

  private canOccupy(wx: number, wy: number): boolean {
    const r = 5.2;
    // Check full body footprint (including upper edge wy - 6) so walking UP stops cleanly at building fronts!
    const checks = [
      [wx - r, wy - 6],
      [wx + r, wy - 6],
      [wx - r, wy + 2],
      [wx + r, wy + 2],
    ];
    const tilesClear = checks.every(([x, y]) =>
      this.isTileWalkable(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE))
    );
    if (!tilesClear) return false;

    // 2. Smart car collision — prevents overlapping cars, but ALWAYS allows moving AWAY so you NEVER get stuck!
    for (const car of this.cars) {
      const dxNew = Math.abs(wx - car.sprite.x);
      const dyNew = Math.abs(wy - car.sprite.y);
      if (dxNew < 15.5 && dyNew < 7.5) {
        const dxCur = Math.abs(this.playerX - car.sprite.x);
        const dyCur = Math.abs(this.playerY - car.sprite.y);
        const curDist = Math.hypot(dxCur, dyCur);
        const newDist = Math.hypot(dxNew, dyNew);
        // Only block if this move pushes closer into the car; always allow stepping away!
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
        return { kind: "zone", id: zone.id, label: `Press E to enter ${b.label}`, zoneId: zone.id };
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
      this.checkBugCollisions();
    } else {
      this.walkFrame = 0;
    }

    this.player.setTexture(`player_${this.facing}_${this.walkFrame}`);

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

  private checkBugCollisions() {
    for (const bug of this.bugs) {
      if (!bug.alive) continue;
      const dist = Math.hypot(bug.sprite.x - this.playerX, bug.sprite.y - this.playerY);
      if (dist < 14) {
        bug.alive = false;
        this.bugsSquashed++;
        retroAudio.bugZap();
        for (let i = 0; i < 6; i++) {
          const p = this.add.rectangle(bug.sprite.x, bug.sprite.y, 2, 2, i % 2 === 0 ? 0xf472b6 : 0xfef08a);
          p.setDepth(950);
          const angle = (Math.PI * 2 * i) / 6;
          this.tweens.add({
            targets: p,
            x: p.x + Math.cos(angle) * 18,
            y: p.y + Math.sin(angle) * 18,
            alpha: 0,
            duration: 360,
            onComplete: () => p.destroy(),
          });
        }
        bug.sprite.destroy();
        eventBus.emit("bug:squashed", { count: this.bugsSquashed, total: this.bugs.length });
      }
    }
  }

  private updateAmbientAnimations(dt: number) {
    this.waterTimer += dt;
    if (this.waterTimer > 0.52) {
      this.waterTimer = 0;
      this.waterFrame = 1 - this.waterFrame;
      for (const ws of this.waterSprites) {
        ws.setTexture(`tile_water_${this.waterFrame}`);
      }
      this.npcSprites.forEach((n) => n.sprite.setTexture(`${n.spriteBase}_${this.waterFrame}`));
    }

    // Cycle city traffic lights!
    this.trafficTimer += dt;
    if (this.trafficTimer > 2.2) {
      this.trafficTimer = 0;
      this.trafficFrame = (this.trafficFrame + 1) % 3;
      this.trafficSprites.forEach((ts) => ts.setTexture(`prop_traffic_${this.trafficFrame}`));
    }

    // Kafka Express Metro loop
    this.trainY += 126 * dt;
    if (this.trainY > MAP_ROWS * TILE_SIZE + 90) this.trainY = -120;
    this.trainCars.forEach((car, i) => {
      car.y = this.trainY - i * 31;
    });

    // Moving pixel city cars — smartly STOP when Ketan walks in front or behind them!
    for (const car of this.cars) {
      const cx = car.sprite.x;
      const cy = car.sprite.y;
      const dxAhead = (this.playerX - cx) * car.dir; // positive if player is ahead in travel direction
      const dyLane = Math.abs(this.playerY - cy);

      const playerBlocking = dxAhead > 8 && dxAhead < 48 && dyLane < 14;
      const playerTooClose = Math.abs(this.playerX - cx) < 20 && dyLane < 10;

      // Also avoid overlapping another car ahead in the same lane
      const carAhead = this.cars.some((other) => {
        if (other === car || other.dir !== car.dir) return false;
        if (Math.abs(other.sprite.y - cy) > 8) return false;
        const ahead = (other.sprite.x - cx) * car.dir;
        return ahead > 0 && ahead < 44;
      });

      const shouldStop = playerBlocking || playerTooClose || carAhead;
      if (playerTooClose) {
        // Immediate hard brake + tiny safety separation so a car can NEVER trap/overlap the player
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

      // Subtle red brake lights glow when stopping for the player!
      car.brakeGlow.setPosition(
        car.sprite.x + (car.dir === 1 ? -car.halfW : car.halfW),
        car.sprite.y
      );
      car.brakeGlow.setAlpha(shouldStop ? 0.9 : 0);
      // Warm headlight beam in Dark/Night mode!
      car.headlight.setPosition(
        car.sprite.x + (car.dir === 1 ? car.halfW + 10 : -(car.halfW + 10)),
        car.sprite.y
      );
      car.headlight.setAlpha(this.currentTheme === "dark" ? 0.65 : 0);
    }

    // Softly drifting city cloud shadows
    for (const cl of this.clouds) {
      cl.img.x += cl.speed * dt;
      if (cl.img.x > MAP_COLS * TILE_SIZE + 160) cl.img.x = -160;
    }

    // Blinking AI server rack LEDs
    if (Math.random() < dt * 3.5) {
      this.ledDots.forEach((led) => {
        if (Math.random() < 0.4) {
          led.setFillStyle(Math.random() < 0.5 ? 0x38bdf8 : Math.random() < 0.5 ? 0x22c55e : 0xf59e0b);
        }
      });
    }

    for (const bug of this.bugs) {
      if (!bug.alive) continue;
      bug.waitTimer -= dt;
      const dx = bug.targetX - bug.sprite.x;
      const dy = bug.targetY - bug.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 3 && bug.waitTimer <= 0) {
        bug.targetX = bug.homeX + (Math.random() - 0.5) * 44;
        bug.targetY = bug.homeY + (Math.random() - 0.5) * 32;
        bug.waitTimer = 0.6 + Math.random() * 0.9;
      } else if (dist >= 3) {
        bug.sprite.x += (dx / dist) * 28 * dt;
        bug.sprite.y += (dy / dist) * 28 * dt;
        bug.sprite.setDepth(bug.sprite.y);
      }
    }

    for (const bird of this.birds) {
      bird.hopTimer -= dt;
      if (bird.hopTimer <= 0) {
        bird.hopTimer = 1.6 + Math.random() * 2.5;
        bird.vx = (Math.random() - 0.5) * 18;
        bird.vy = (Math.random() - 0.5) * 18;
      }
      const nextX = bird.sprite.x + bird.vx * dt;
      const nextY = bird.sprite.y + bird.vy * dt;
      if (Math.hypot(nextX - bird.homeX, nextY - bird.homeY) < 42) {
        bird.sprite.x = nextX;
        bird.sprite.y = nextY;
        bird.sprite.setDepth(nextY);
      }
      bird.vx *= 0.95;
      bird.vy *= 0.95;
    }

    for (const p of this.petals) {
      p.rect.x += p.vx * dt;
      p.rect.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        p.rect.x = 23 * TILE_SIZE + Math.random() * 280;
        p.rect.y = 18 * TILE_SIZE + Math.random() * 200;
        p.life = 3 + Math.random() * 4;
      }
    }

    this.steamTimer += dt;
    if (this.steamTimer > 0.55) {
      this.steamTimer = 0;
      const puff = this.add.circle(32.5 * TILE_SIZE, 38 * TILE_SIZE, 2, 0xffffff, 0.55);
      puff.setDepth(920);
      this.tweens.add({
        targets: puff,
        y: puff.y - 16,
        x: puff.x + (Math.random() - 0.5) * 8,
        alpha: 0,
        scale: 2.2,
        duration: 1400,
        onComplete: () => puff.destroy(),
      });
    }

    if (this.currentTheme === "dark") {
      const pulse = Math.sin(this.time.now * 0.004) * 0.05;
      this.lanternGlows.forEach((g) => g.setAlpha(0.88 + pulse));
    }
  }
}
