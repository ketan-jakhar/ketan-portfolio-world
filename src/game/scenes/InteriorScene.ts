import * as Phaser from "phaser";
import { INTERIORS, type InteriorBlueprint, type InteriorFloorData } from "@/data/interiors";
import { TILE_SIZE, type NpcDefinition, type ZoneId } from "@/data/portfolio";
import { eventBus, type InteractablePayload, type ThemeMode } from "@/game/events";
import { retroAudio } from "@/game/systems/audio";
import { findPath, type GridPoint } from "@/game/systems/pathfinding";
import {
  ensureInteriorTextures,
  getNpcSpriteBase,
  HD_DISPLAY_INV,
  releaseInteriorTextures,
} from "@/game/systems/textures";
import { formatActionPrompt, isCompactOrTouch } from "@/lib/input";

const ROOM_SPEED = 116;

function makeLabelStyle(bg = "rgba(15, 23, 42, 0.92)", color = "#f8fafc", size = "8.5px") {
  return {
    fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
    fontSize: size,
    fontStyle: "bold",
    color,
    backgroundColor: bg,
    padding: { x: 5, y: 2.5 },
    resolution: 3,
  };
}

export class InteriorScene extends Phaser.Scene {
  private blueprint!: InteriorBlueprint;
  private zoneId: ZoneId = "work";
  private floor: 1 | 2 = 1;
  private activeFloor!: InteriorFloorData;
  private isSwitchingFloor = false;
  private isExiting = false;
  private arrivedViaElevator = false;
  private elevatorDoors: {
    left: Phaser.GameObjects.Rectangle;
    right: Phaser.GameObjects.Rectangle;
    centerX: number;
    centerY: number;
  } | null = null;
  private stairCooldownUntil = 0;
  private solidGrid: boolean[][] = [];
  private player!: Phaser.GameObjects.Sprite;
  private heroRing!: Phaser.GameObjects.Ellipse;
  private heroArrow!: Phaser.GameObjects.Triangle;
  private playerX = 0;
  private playerY = 0;
  private facing: "down" | "up" | "left" | "right" = "up";
  private walkAnimTimer = 0;
  private walkFrame = 0;
  private stepSoundTimer = 0;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  private keyShift!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyBack!: Phaser.Input.Keyboard.Key;
  private joystickVec = { x: 0, y: 0 };
  private mobileSprint = false;
  private pausedByModal = false;

  private movePath: GridPoint[] = [];
  private pathMarker!: Phaser.GameObjects.Arc;
  private pendingInteractAfterWalk: InteractablePayload | null = null;
  private stationPrompts: Map<string, Phaser.GameObjects.Text> = new Map();
  private npcPrompts: Map<string, Phaser.GameObjects.Text> = new Map();
  private npcSprites: { sprite: Phaser.GameObjects.Sprite; spriteBase: string; facing: "down" | "up" | "left" | "right" }[] = [];
  private npcAnimTimer = 0;
  private npcFrame = 0;
  private exitPrompt!: Phaser.GameObjects.Text;
  private lastInteractKey = "";
  private themeOverlay!: Phaser.GameObjects.Rectangle;
  private vignetteOverlay!: Phaser.GameObjects.Image;
  private isTouch = false;
  private motes: { rect: Phaser.GameObjects.Rectangle; vx: number; vy: number }[] = [];
  private steamPuffs: { rect: Phaser.GameObjects.Rectangle; baseX: number; baseY: number; phase: number }[] = [];
  private ledDots: Phaser.GameObjects.Rectangle[] = [];
  private unsubs: (() => void)[] = [];

  constructor() {
    super("InteriorScene");
  }

  init(data: { zoneId?: ZoneId; floor?: 1 | 2; viaElevator?: boolean }) {
    this.zoneId = data.zoneId ?? "work";
    this.blueprint = INTERIORS[this.zoneId] ?? INTERIORS.hub;
    this.floor = data.floor === 2 && this.blueprint.upperFloor ? 2 : 1;
    this.arrivedViaElevator = Boolean(data.viaElevator);
    this.elevatorDoors = null;
    this.activeFloor =
      this.floor === 2 && this.blueprint.upperFloor
        ? this.blueprint.upperFloor
        : {
            title: this.blueprint.title,
            subtitle: this.blueprint.subtitle,
            stations: this.blueprint.stations,
            decor: this.blueprint.decor,
            npcs: this.blueprint.npcs,
          };
    this.isSwitchingFloor = false;
    this.isExiting = false;
    this.stairCooldownUntil = Date.now() + 750;
    this.movePath = [];
    this.pendingInteractAfterWalk = null;
    this.joystickVec = { x: 0, y: 0 };
    this.lastInteractKey = "";
    this.pausedByModal = false;
  }

  create() {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.stationPrompts.clear();
    this.npcPrompts.clear();
    this.npcSprites = [];
    this.motes = [];
    this.steamPuffs = [];
    this.ledDots = [];
    this.isTouch = isCompactOrTouch();

    // Lazy on-demand texture loading for interior props!
    ensureInteriorTextures(this);

    const bp = this.blueprint;
    const fl = this.activeFloor;
    const roomW = bp.cols * TILE_SIZE;
    const roomH = bp.rows * TILE_SIZE;

    this.cameras.main.setBackgroundColor("#0b1120");
    this.cameras.main.removeBounds();
    this.cameras.main.setRoundPixels(true);

    this.solidGrid = Array.from({ length: bp.rows }, (_, r) =>
      Array.from({ length: bp.cols }, (_, c) => {
        if (r < 2 || r === bp.rows - 1 || c === 0 || c === bp.cols - 1) return true;
        return false;
      })
    );
    if (this.floor === 1) {
      this.solidGrid[bp.exitTile.y][bp.exitTile.x] = false;
    }

    // 1. Distinct Theme-Specific Floor Rendering!
    this.renderThemedFloor(bp, roomW, roomH);

    // 2. Walls, Windows, Baseboard & Wall Story Decor
    this.renderWalls(bp, roomW, roomH);

    // 3. Cozy Decor Props & Blinking Server Racks
    fl.decor.forEach((d) => {
      const px = d.tileX * TILE_SIZE + TILE_SIZE / 2;
      const py = d.tileY * TILE_SIZE + TILE_SIZE;
      const sprite = this.add.image(px, py, `int_${d.prop}`).setScale(HD_DISPLAY_INV);
      sprite.setOrigin(0.5, 0.88);
      sprite.setDepth(py);
      if (d.solid) {
        this.solidGrid[d.tileY][d.tileX] = true;
        if (
          d.prop === "meeting_table" ||
          d.prop === "round_table" ||
          d.prop === "reception" ||
          d.prop === "book_table" ||
          d.prop === "cafe_counter"
        ) {
          if (d.tileX - 1 > 0) this.solidGrid[d.tileY][d.tileX - 1] = true;
          if (d.tileX + 1 < bp.cols - 1) this.solidGrid[d.tileY][d.tileX + 1] = true;
        }
      }
      if (d.prop === "server" || d.prop === "printer") {
        const led = this.add.rectangle(px + (d.prop === "printer" ? 5 : -2), py - 12, 2, 2, 0x38bdf8, 1).setDepth(py + 2);
        this.ledDots.push(led);
      } else if (d.prop === "coffee_machine") {
        this.addSteamSource(px - 4, py - 17);
      } else if (d.prop === "lamp_floor") {
        // Warm cozy radial light pool radiating around standing lamps!
        this.add
          .image(px, py - 18, "fx_glow")
          .setTint(0xfde68a)
          .setScale(3.1)
          .setAlpha(0.32)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(1.9);
      } else if (d.prop === "arcade_cab") {
        // Neon floor reflection glow beneath arcade machines!
        this.add
          .image(px, py - 4, "fx_glow")
          .setTint(0xec4899)
          .setScale(2.1)
          .setAlpha(0.24)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(1.8);
      } else if (d.prop === "cafe_laptop" || d.prop === "cafe_pair") {
        // Subtle warm mug steam wisps on hot coffee tables (desktop only)
        if (!this.isTouch) {
          this.addSteamSource(px + (d.prop === "cafe_laptop" ? 4 : -4), py - 11);
        }
      }
    });

    // 4. Interactive Stations (Desks, Terminals, Cabinets, Trophies, Chai Bar, Stairs!)
    fl.stations.forEach((st) => {
      const sx = st.tileX * TILE_SIZE + TILE_SIZE / 2;
      const sy = st.tileY * TILE_SIZE + TILE_SIZE / 2;
      const accentInt = Phaser.Display.Color.HexStringToColor(st.color).color;

      this.add
        .image(sx, sy + 2, "fx_glow")
        .setTint(accentInt)
        .setScale(2.1)
        .setAlpha(0.28)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(1.8);
      this.add
        .circle(sx, sy + 2, 13, accentInt, 0.22)
        .setStrokeStyle(1.5, accentInt, 0.9)
        .setDepth(2);

      const isPortal = st.prop === "stairs_up" || st.prop === "stairs_down" || st.prop === "elevator";
      const sprite = this.add.image(sx, sy + 6, `int_${st.prop}`).setScale(HD_DISPLAY_INV);
      sprite.setOrigin(0.5, 0.85);
      sprite.setDepth(isPortal ? 3 : sy + 4);
      // Stairs & elevator are genuinely walkable (NOT solid walls!), while desks/trophies/screens remain solid
      if (!isPortal) {
        this.solidGrid[st.tileY][st.tileX] = true;
      }

      if (st.prop === "elevator") {
        // Dark shaft recess + animated sliding brushed-steel left/right doors!
        this.add.rectangle(sx, sy - 6, 20, 21, 0x020617, 1).setDepth(sy - 6);
        const leftDoor = this.add
          .rectangle(sx - 4.8, sy - 6, 9.6, 20.5, 0x94a3b8, 1)
          .setStrokeStyle(0.7, 0xe2e8f0, 0.85)
          .setDepth(sy + 14);
        const rightDoor = this.add
          .rectangle(sx + 4.8, sy - 6, 9.6, 20.5, 0x94a3b8, 1)
          .setStrokeStyle(0.7, 0xe2e8f0, 0.85)
          .setDepth(sy + 14);
        this.elevatorDoors = { left: leftDoor, right: rightDoor, centerX: sx, centerY: sy - 2 };
      }

      if (st.prop === "screen") {
        const led = this.add.rectangle(sx + 7, sy - 6, 2, 2, accentInt, 1).setDepth(sy + 8);
        this.ledDots.push(led);
      } else if (st.prop === "cafe_counter" || (st.prop === "bar" && st.action.kind === "chai")) {
        this.addSteamSource(sx - 10, sy - 11);
      } else if (st.prop === "ps_station") {
        // Subtle pulsing PlayStation blue LED glow pool
        const psGlow = this.add
          .image(sx + 8, sy - 2, "fx_glow")
          .setTint(0x38bdf8)
          .setScale(1.8)
          .setAlpha(0.34)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(sy + 6);
        this.tweens.add({ targets: psGlow, alpha: { from: 0.22, to: 0.45 }, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      } else if (st.prop === "vinyl_turntable") {
        // Tiny rotating sheen glint on spinning LP record
        const gleam = this.add.rectangle(sx, sy - 5, 2.2, 0.9, 0xfef9c3, 0.85).setDepth(sy + 8);
        this.tweens.add({ targets: gleam, angle: 360, duration: 2200, repeat: -1 });
      }

      // Company logo + name + from–to dates OR clean label + subtitle placed above station!
      if (st.logoKey && this.textures.exists(st.logoKey)) {
        const nameY = st.dateLabel ? sy - 27 : sy - 18;
        const textMaxW = Math.max(st.label.length * 5.2, (st.dateLabel?.length ?? 0) * 3.6);
        const badgeW = Math.max(86, textMaxW + 30);
        const logoX = sx - badgeW / 2 + 11.5;
        const textX = logoX + 10 + (badgeW - 22) / 2;
        this.add
          .rectangle(sx, nameY + 4, badgeW, st.dateLabel ? 20 : 14, 0x0f172a, 0.92)
          .setStrokeStyle(0.9, accentInt, 0.7)
          .setDepth(898);
        this.add
          .image(logoX, nameY + 4, st.logoKey)
          .setScale(HD_DISPLAY_INV * 0.56)
          .setDepth(900);
        this.add
          .text(textX, st.dateLabel ? nameY - 0.5 : nameY + 4, st.label, {
            fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
            fontSize: "6.8px",
            fontStyle: "bold",
            color: "#f8fafc",
            resolution: 3,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(901);
        if (st.dateLabel) {
          this.add
            .text(textX, nameY + 8.5, st.dateLabel, {
              fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
              fontSize: "5.2px",
              color: "#cbd5e1",
              resolution: 3,
            })
            .setOrigin(0.5, 0.5)
            .setDepth(901);
        }
      } else if (st.dateLabel) {
        const placeBelow = st.prop === "cafe_counter";
        const nameY = placeBelow ? sy + 12 : sy - 25;
        const badgeW = Math.max(66, Math.max(st.label.length * 4.9, st.dateLabel.length * 3.7) + 12);
        this.add
          .rectangle(sx, nameY + 4, badgeW, 18, 0x0f172a, 0.9)
          .setStrokeStyle(0.8, accentInt, 0.65)
          .setDepth(898);
        this.add
          .text(sx, nameY - 0.2, st.label, {
            fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
            fontSize: "6.3px",
            fontStyle: "bold",
            color: st.color,
            resolution: 3,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(901);
        this.add
          .text(sx, nameY + 8.2, st.dateLabel, {
            fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, sans-serif',
            fontSize: "5px",
            color: "#cbd5e1",
            resolution: 3,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(901);
      } else {
        const nameTag = this.add.text(
          sx,
          sy - 17,
          st.label,
          makeLabelStyle("rgba(15,23,42,0.92)", st.color, "7px")
        );
        nameTag.setOrigin(0.5, 1);
        nameTag.setDepth(900);
      }

      const prompt = this.add.text(
        sx,
        st.logoKey && st.dateLabel ? sy - 42 : sy - 30,
        formatActionPrompt(
          st.prop === "elevator"
            ? st.action.kind === "floor" && st.action.targetFloor === 2
              ? "Step in · Floor 2"
              : "Step in · Floor 1"
            : st.prop === "stairs_up"
            ? "Walk up · Floor 2"
            : st.prop === "stairs_down"
            ? "Walk down · Floor 1"
            : "Press E",
          this.isTouch
        ),
        makeLabelStyle(st.color, "#0f172a", "7px")
      );
      prompt.setOrigin(0.5, 1);
      prompt.setVisible(false);
      prompt.setDepth(920);
      this.tweens.add({
        targets: prompt,
        y: prompt.y - 3,
        duration: 550,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.stationPrompts.set(st.id, prompt);
    });

    // 5. Friendly Interactive Indoor NPCs (true 4-dir facing + subtle live conversation pips!)
    fl.npcs.forEach((def) => {
      const nx = def.tileX * TILE_SIZE + TILE_SIZE / 2;
      const ny = def.tileY * TILE_SIZE + TILE_SIZE;
      const spriteBase = getNpcSpriteBase(def.id);
      const facing = def.facing ?? "down";
      const dirKey = `${spriteBase}_${facing}_0`;
      const seatedKey = `${spriteBase}_seated_${facing}`;
      const isSeated = Boolean(def.seated && this.textures.exists(seatedKey));
      const initialTex = isSeated ? seatedKey : this.textures.exists(dirKey) ? dirKey : `${spriteBase}_0`;
      const sprite = this.add.sprite(nx, ny, initialTex).setScale(HD_DISPLAY_INV);
      sprite.setOrigin(0.5, 0.9);
      sprite.setDepth(ny);
      if (!isSeated) this.npcSprites.push({ sprite, spriteBase, facing });
      // Treat indoor NPCs as real solid bodies
      if (def.tileY >= 0 && def.tileY < bp.rows && def.tileX >= 0 && def.tileX < bp.cols) {
        this.solidGrid[def.tileY][def.tileX] = true;
      }

      // Subtle alternating chat pips for conversing pairs (Cafe Friends, Conference Room)
      if (
        def.id === "cafe-guest-1" ||
        def.id === "cafe-guest-2" ||
        def.id === "work-conf-1" ||
        def.id === "work-conf-3"
      ) {
        const pipText = def.id === "cafe-guest-1" || def.id === "work-conf-1" ? "•••" : "!";
        const pip = this.add
          .text(nx + (facing === "right" ? 7 : -7), ny - 16, pipText, makeLabelStyle("rgba(15,23,42,0.85)", def.accent, "5.5px"))
          .setOrigin(0.5)
          .setDepth(905)
          .setAlpha(0.15);
        this.tweens.add({
          targets: pip,
          alpha: { from: 0.1, to: 0.95 },
          duration: 1400,
          delay: def.id.endsWith("2") || def.id.endsWith("3") ? 900 : 0,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }

      // Place up-facing worker/reader nameplates BELOW feet so monitors, books & tabletops stay 100% clear!
      const tagBelow = facing === "up";
      const tag = this.add.text(
        nx,
        tagBelow ? ny + 2 : ny - 21,
        def.name,
        makeLabelStyle("rgba(15,23,42,0.88)", "#f8fafc", "6.4px")
      );
      tag.setOrigin(0.5, tagBelow ? 0 : 1);
      tag.setDepth(900);
      // Keep the crowded reading hall legible. Students remain interactive.
      if (def.seated) tag.setVisible(false);

      const prompt = this.add.text(
        nx,
        ny - 35,
        this.isTouch ? "Tap · Talk" : "Press E · Talk",
        makeLabelStyle(def.accent, "#0f172a", "7px")
      );
      prompt.setOrigin(0.5, 1);
      prompt.setVisible(false);
      prompt.setDepth(920);
      this.tweens.add({
        targets: prompt,
        y: prompt.y - 3,
        duration: 560,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.npcPrompts.set(def.id, prompt);

      if (!isSeated) {
        this.tweens.add({
          targets: sprite,
          y: ny - 2,
          duration: 780 + Math.random() * 200,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
    });

    // 6. Glowing South Exit Mat (only on Ground Floor; Floor 2 exits via Stairs to F1!)
    const ex = bp.exitTile.x * TILE_SIZE + TILE_SIZE / 2;
    const ey = bp.exitTile.y * TILE_SIZE + TILE_SIZE / 2;
    if (this.floor === 1) {
      this.add
        .rectangle(ex, ey, TILE_SIZE * 2.1, TILE_SIZE * 0.95, 0x10b981, 0.45)
        .setStrokeStyle(1.5, 0x6ee7b7, 0.95)
        .setDepth(2);
      this.add
        .text(ex, ey + 11, "EXIT TO MAP", makeLabelStyle("#059669", "#ffffff", "7px"))
        .setOrigin(0.5, 0)
        .setDepth(900);
    }

    this.exitPrompt = this.add.text(
      ex,
      ey - 16,
      this.isTouch ? "Tap · Exit" : "Press E · Exit",
      makeLabelStyle("#10b981", "#052e16", "7.5px")
    );
    this.exitPrompt.setOrigin(0.5, 1);
    this.exitPrompt.setVisible(false);
    this.exitPrompt.setDepth(920);

    // 7. Ambient Dust Motes / Neon Sparkles (capped lower on mobile for low memory!)
    const moteCount = typeof window !== "undefined" && window.innerWidth < 768 ? 6 : 12;
    for (let i = 0; i < moteCount; i++) {
      const m = this.add.rectangle(
        TILE_SIZE * 2 + Math.random() * (roomW - TILE_SIZE * 4),
        TILE_SIZE * 2.5 + Math.random() * (roomH - TILE_SIZE * 4),
        1.5,
        1.5,
        bp.theme === "arcade" ? 0xf472b6 : bp.theme === "cyber" ? 0x38bdf8 : 0xfef9c3,
        0.55
      );
      m.setDepth(850);
      this.motes.push({
        rect: m,
        vx: (Math.random() - 0.5) * 6,
        vy: -3 - Math.random() * 4,
      });
    }

    // 8. Click-to-walk Marker & Player
    this.pathMarker = this.add.circle(0, 0, 6, 0x38bdf8, 0.3);
    this.pathMarker.setStrokeStyle(1.5, 0x38bdf8, 0.95);
    this.pathMarker.setVisible(false);
    this.pathMarker.setDepth(5);

    const stairSpawn =
      this.floor === 2
        ? fl.stations.find((s) => s.prop === "stairs_down" || s.prop === "elevator")
        : null;
    this.playerX = (stairSpawn ? stairSpawn.tileX - (stairSpawn.prop === "elevator" ? 1.5 : 0) : bp.spawnTile.x) * TILE_SIZE + TILE_SIZE / 2;
    this.playerY = (stairSpawn ? stairSpawn.tileY + (stairSpawn.prop === "elevator" ? 0.4 : 1.15) : bp.spawnTile.y) * TILE_SIZE + TILE_SIZE / 2;
    this.facing = "up";
    this.player = this.add.sprite(this.playerX, this.playerY, "player_up_0").setScale(HD_DISPLAY_INV * 1.14);
    this.player.setOrigin(0.5, 0.85);
    this.player.setDepth(this.playerY);
    this.heroRing = this.add.ellipse(this.playerX, this.playerY + 1, 20, 9, 0x38bdf8, 0.16);
    this.heroRing.setStrokeStyle(1.4, 0x0ea5e9, 0.88);
    this.heroRing.setDepth(this.playerY - 2);
    this.heroArrow = this.add.triangle(this.playerX, this.playerY - 31, 0, 0, 7, 0, 3.5, 5, 0xfbbf24, 0.95);
    this.heroArrow.setStrokeStyle(1, 0x0f172a, 0.9);
    this.heroArrow.setDepth(925);

    this.updateCameraZoom();
    this.cameras.main.fadeIn(180, 12, 16, 28);

    // Arrival elevator animation: doors open -> MC steps out -> doors close!
    if (this.arrivedViaElevator && this.elevatorDoors) {
      this.playElevatorArrival();
    }

    this.themeOverlay = this.add.rectangle(0, 0, 4000, 4000, 0x0b1026, 0);
    this.themeOverlay.setScrollFactor(0);
    this.themeOverlay.setDepth(9999);

    if (this.textures.exists("fx_vignette")) {
      this.vignetteOverlay = this.add.image(
        this.scale.width / 2,
        this.scale.height / 2,
        "fx_vignette"
      );
      this.vignetteOverlay.setScrollFactor(0);
      this.vignetteOverlay.setDepth(9998);
      this.vignetteOverlay.setDisplaySize(this.scale.width * 1.15, this.scale.height * 1.15);
      this.vignetteOverlay.setAlpha(0.35);
    }
    const initialTheme: ThemeMode =
      typeof document !== "undefined" && document.documentElement.dataset.theme === "dark"
        ? "dark"
        : "light";
    this.applyTheme(initialTheme);

    this.setupInputs();
    this.setupEventBridge();
    this.scale.on("resize", this.updateCameraZoom, this);

    eventBus.emit("interior:changed", this.zoneId);
    eventBus.emit("interior:floorChanged", { zoneId: this.zoneId, floor: this.floor });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubs.forEach((u) => u());
      this.unsubs = [];
      this.tweens.killAll();
      this.scale.off("resize", this.updateCameraZoom, this);
      // Unload interior GPU textures safely AFTER scene leaves active render pass!
      if (!this.isSwitchingFloor) {
        const texScene = this;
        this.children.removeAll(true);
        setTimeout(() => {
          if (!texScene.scene.isActive("InteriorScene")) {
            releaseInteriorTextures(texScene);
          }
        }, 80);
      }
    });
  }

  private renderThemedFloor(bp: InteriorBlueprint, roomW: number, roomH: number) {
    for (let r = 2; r < bp.rows - 1; r++) {
      for (let c = 1; c < bp.cols - 1; c++) {
        const col = (r + c) % 2 === 0 ? bp.floorHex : bp.floorAltHex;
        this.add
          .rectangle(
            c * TILE_SIZE + TILE_SIZE / 2,
            r * TILE_SIZE + TILE_SIZE / 2,
            TILE_SIZE,
            TILE_SIZE,
            col
          )
          .setDepth(0);

        if (bp.theme === "cyber" || bp.theme === "office") {
          this.add.rectangle(c * TILE_SIZE + TILE_SIZE / 2, r * TILE_SIZE + 0.5, TILE_SIZE, 0.5, 0x38bdf8, 0.09).setDepth(0.5);
          this.add.rectangle(c * TILE_SIZE + 0.5, r * TILE_SIZE + TILE_SIZE / 2, 0.5, TILE_SIZE, 0x38bdf8, 0.09).setDepth(0.5);
        } else if (bp.theme === "loft" || bp.theme === "lounge") {
          this.add.rectangle(c * TILE_SIZE + TILE_SIZE / 2, r * TILE_SIZE + 0.5, TILE_SIZE, 0.7, 0x451a03, 0.14).setDepth(0.5);
        } else if (bp.theme === "concierge") {
          this.add.rectangle(c * TILE_SIZE + TILE_SIZE / 2, r * TILE_SIZE + 0.5, TILE_SIZE, 0.6, 0x64748b, 0.14).setDepth(0.5);
        }
      }
    }

    // Center Carpet / Architectural Zone Layouts — unmistakably DIFFERENT per building!
    if (bp.theme === "loft") {
      // Warm cozy woven rug + hearth glow near north wall
      this.add.rectangle(roomW / 2, roomH * 0.54, roomW - TILE_SIZE * 7, roomH - TILE_SIZE * 6.5, 0x0284c7, 0.2).setStrokeStyle(1.5, 0x38bdf8, 0.55).setDepth(1);
      this.add.rectangle(TILE_SIZE * 6.5, TILE_SIZE * 10.5, TILE_SIZE * 6, TILE_SIZE * 3, 0xf59e0b, 0.22).setStrokeStyle(1, 0xfbbf24, 0.55).setDepth(1.1);
      // Warm amber fireplace glow in north center
      this.add.image(roomW / 2, TILE_SIZE * 2.2, "fx_glow").setTint(0xfb923c).setScale(4, 2.2).setAlpha(0.32).setBlendMode(Phaser.BlendModes.ADD).setDepth(1.6);
    } else if (bp.theme === "office") {
      if (this.floor === 1) {
        // Corporate Lobby: dedicated fluted walnut & brass feature wall directly behind reception!
        this.add.rectangle(TILE_SIZE * 14.5, TILE_SIZE * 13.8, TILE_SIZE * 6.5, TILE_SIZE * 3.8, 0xe2e8f0, 0.14).setDepth(1);
        this.add.rectangle(TILE_SIZE * 14.5, TILE_SIZE * 11.4, TILE_SIZE * 7.8, TILE_SIZE * 2.8, 0x2a1a10, 0.84).setStrokeStyle(1.4, 0xfbbf24, 0.65).setDepth(1.1);
        // Subtle vertical walnut slats inside feature wall
        for (let sx = 11.1; sx <= 17.9; sx += 0.55) {
          this.add.rectangle(TILE_SIZE * sx, TILE_SIZE * 11.4, 1.1, TILE_SIZE * 2.5, 0x5c3d28, 0.42).setDepth(1.15);
        }
        const coveGlow = this.add.image(TILE_SIZE * 14.5, TILE_SIZE * 11.5, "fx_glow").setTint(0xfde68a).setScale(4.2, 1.8).setAlpha(0.24).setBlendMode(Phaser.BlendModes.ADD).setDepth(1.3);
        this.tweens.add({ targets: coveGlow, alpha: { from: 0.18, to: 0.29 }, duration: 2400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

        // Clean architectural desk inlays for all 5 companies behind reception
        [
          [6.5, 5.5], [14.5, 5.5], [22.5, 5.5],
          [10.5, 8.5], [18.5, 8.5],
        ].forEach(([cx, cy]) => {
          this.add.rectangle(TILE_SIZE * cx, TILE_SIZE * cy, TILE_SIZE * 5.6, TILE_SIZE * 2.9, 0x0f172a, 0.24).setStrokeStyle(0.9, 0x94a3b8, 0.35).setDepth(1);
          this.add.image(TILE_SIZE * cx, TILE_SIZE * (cy - 0.3), "fx_glow").setTint(0xfef3c7).setScale(2.8, 1.6).setAlpha(0.14).setBlendMode(Phaser.BlendModes.ADD).setDepth(1.3);
        });
        // Glass partitions between top-row pods
        this.add.rectangle(TILE_SIZE * 10.5, TILE_SIZE * 5.4, 2.5, TILE_SIZE * 2.6, 0xbae6fd, 0.38).setDepth(3);
        this.add.rectangle(TILE_SIZE * 18.5, TILE_SIZE * 5.4, 2.5, TILE_SIZE * 2.6, 0xbae6fd, 0.38).setDepth(3);
        // Elevator lobby bay right beside reception
        this.add.rectangle(TILE_SIZE * 24.5, TILE_SIZE * 12.5, TILE_SIZE * 3.4, TILE_SIZE * 3.2, 0x1e293b, 0.55).setStrokeStyle(1.1, 0x34d399, 0.6).setDepth(1);
      } else {
        // Active Corporate Floor 2: Manager Cabin, 2x2 Unique Cubicle Bay, Glass Conference Room & Coffee Pantry!
        // NW Manager Cabin (warm herringbone wood inlay + glass partition mullions)
        this.add.rectangle(TILE_SIZE * 5.5, TILE_SIZE * 5.5, TILE_SIZE * 7.2, TILE_SIZE * 5.4, 0x452613, 0.34).setStrokeStyle(1.6, 0xbae6fd, 0.65).setDepth(1);
        this.add.rectangle(TILE_SIZE * 5.5, TILE_SIZE * 5.8, TILE_SIZE * 4.4, TILE_SIZE * 2.6, 0x0f172a, 0.38).setDepth(1.05);
        this.add.text(TILE_SIZE * 5.5, TILE_SIZE * 3.4, "CABIN", makeLabelStyle("rgba(15,23,42,0.85)", "#e2e8f0", "5.5px")).setOrigin(0.5).setDepth(2);
        // Center Cubicle Bay (acoustic charcoal carpet tile zone)
        this.add.rectangle(TILE_SIZE * 13.5, TILE_SIZE * 10.2, TILE_SIZE * 8.6, TILE_SIZE * 7.4, 0x0f172a, 0.3).setStrokeStyle(1, 0x64748b, 0.45).setDepth(1);
        // NE Glass Conference Room (acoustic glass + TV + faint projector beam!)
        this.add.rectangle(TILE_SIZE * 21.5, TILE_SIZE * 6.0, TILE_SIZE * 8.2, TILE_SIZE * 5.6, 0x0f766e, 0.2).setStrokeStyle(1.8, 0xbae6fd, 0.72).setDepth(1);
        this.add.text(TILE_SIZE * 21.5, TILE_SIZE * 3.5, "CONFERENCE ROOM · LIVE", makeLabelStyle("rgba(6,78,59,0.9)", "#6ee7b7", "5.4px")).setOrigin(0.5).setDepth(2);
        if (this.textures.exists("int_conf_tv")) {
          this.add.image(TILE_SIZE * 21.5, TILE_SIZE * 1.15, "int_conf_tv").setScale(HD_DISPLAY_INV * 0.92).setDepth(2.6);
          this.add.image(TILE_SIZE * 21.5, TILE_SIZE * 2.8, "fx_glow").setTint(0x38bdf8).setScale(2.8, 1.4).setAlpha(0.2).setBlendMode(Phaser.BlendModes.ADD).setDepth(1.3);
        }
        // Subtle ceiling projector + faint translucent cone beam (desktop only)
        if (!this.isTouch) {
          this.add.rectangle(TILE_SIZE * 21.5, TILE_SIZE * 8.4, 7, 4, 0xf8fafc, 0.85).setStrokeStyle(0.7, 0x334155, 0.8).setDepth(440);
          const beam = this.add.triangle(TILE_SIZE * 21.5, TILE_SIZE * 5.0, 0, 56, -24, 0, 24, 0, 0xbae6fd, 0.065).setDepth(1.25);
          this.tweens.add({ targets: beam, alpha: { from: 0.045, to: 0.09 }, duration: 2200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
        }
        // Live red/emerald status light beside glass doorway
        const liveDot = this.add.circle(TILE_SIZE * 17.4, TILE_SIZE * 8.7, 2.0, 0x22c55e, 1).setDepth(3.5);
        this.ledDots.push(liveDot as unknown as Phaser.GameObjects.Rectangle);
        // SW Coffee Pantry
        this.add.rectangle(TILE_SIZE * 5.5, TILE_SIZE * 12.8, TILE_SIZE * 7.2, TILE_SIZE * 4.2, 0x78350f, 0.24).setStrokeStyle(1, 0xfbbf24, 0.48).setDepth(1);
        this.add.text(TILE_SIZE * 5.5, TILE_SIZE * 11.1, "PANTRY & COFFEE", makeLabelStyle("rgba(69,26,3,0.85)", "#fde68a", "5.2px")).setOrigin(0.5).setDepth(2);
        // East Elevator Bay
        this.add.rectangle(TILE_SIZE * 24.5, TILE_SIZE * 12.5, TILE_SIZE * 3.4, TILE_SIZE * 3.2, 0x1e293b, 0.55).setStrokeStyle(1.1, 0x38bdf8, 0.6).setDepth(1);
      }
    } else if (bp.theme === "cyber") {
      // Glowing cyan matrix circuit bus lines + clear Skills F2 elevator sign!
      this.add.rectangle(roomW / 2, TILE_SIZE * 5.5, TILE_SIZE * 20, 2.5, 0x38bdf8, 0.55).setDepth(1.2);
      this.add.rectangle(roomW / 2, TILE_SIZE * 10.5, TILE_SIZE * 18, 2.5, 0x34d399, 0.55).setDepth(1.2);
      this.add.rectangle(roomW / 2, TILE_SIZE * 8.6, 2.5, TILE_SIZE * 6.4, 0xfbbf24, 0.5).setDepth(1.2);
      this.add.circle(roomW / 2, TILE_SIZE * 12.5, 36, 0x0284c7, 0.22).setStrokeStyle(2, 0x38bdf8, 0.75).setDepth(1.1);
      this.add.rectangle(TILE_SIZE * 24.5, TILE_SIZE * 11.5, TILE_SIZE * 3.4, TILE_SIZE * 3.2, 0x0c4a6e, 0.5).setStrokeStyle(1.1, 0x38bdf8, 0.7).setDepth(1);
      this.add
        .text(TILE_SIZE * 22.8, TILE_SIZE * 13.7, "↑ Full skills list upstairs", makeLabelStyle("rgba(15,23,42,0.88)", "#7dd3fc", "5.5px"))
        .setOrigin(0.5)
        .setDepth(4);
    } else if (bp.theme === "gallery") {
      // Sleek minimalist art-museum skylights & spotlight floor ovals
      this.add.rectangle(roomW / 2, roomH * 0.4, roomW - TILE_SIZE * 7, TILE_SIZE * 2.2, 0xe0f2fe, 0.1).setStrokeStyle(1, 0xbae6fd, 0.35).setDepth(1);
      this.add.rectangle(roomW / 2, roomH * 0.66, TILE_SIZE * 15, TILE_SIZE * 2.6, 0x0f172a, 0.25).setStrokeStyle(1, 0x64748b, 0.5).setDepth(1);
    } else if (bp.theme === "arcade") {
      // Vibrant retro neon double-frame dancefloor!
      this.add.rectangle(roomW / 2, roomH * 0.52, roomW - TILE_SIZE * 5, roomH - TILE_SIZE * 5.2, 0x311042, 0.52).setStrokeStyle(2.5, 0xec4899, 0.9).setDepth(1);
      this.add.rectangle(roomW / 2, roomH * 0.52, roomW - TILE_SIZE * 7.5, roomH - TILE_SIZE * 7.5, 0x0f172a, 0.35).setStrokeStyle(1.5, 0x38bdf8, 0.8).setDepth(1.1);
      // Glowing retro grid stripes across center
      for (let gx = 6; gx <= bp.cols - 6; gx += 4) {
        this.add.rectangle(gx * TILE_SIZE, roomH * 0.52, 1.5, roomH - TILE_SIZE * 7.6, 0xec4899, 0.28).setDepth(1.2);
      }
    } else if (bp.theme === "library") {
      // Grand collegiate crimson & gold carpet runner + study alcove rugs
      this.add.rectangle(roomW / 2, roomH * 0.56, TILE_SIZE * 3.8, roomH - TILE_SIZE * 5, 0x991b1b, 0.45).setStrokeStyle(2, 0xfbbf24, 0.8).setDepth(1);
      for (const x of [6.5, 18.5]) {
        for (const y of [7, 11]) {
          this.add.rectangle(TILE_SIZE * x, TILE_SIZE * y, TILE_SIZE * 5.2, TILE_SIZE * 3.5, 0x7f1d1d, 0.22)
            .setStrokeStyle(1, 0xfbbf24, 0.55).setDepth(1);
        }
      }
      for (const x of [3, 6, 9, 17, 20, 23]) {
        this.add.image(TILE_SIZE * (x + 0.5), TILE_SIZE * 3.2, "fx_glow")
          .setTint(0xfbbf24).setScale(1.5).setAlpha(0.15)
          .setBlendMode(Phaser.BlendModes.ADD).setDepth(1.9);
      }
    } else if (bp.theme === "lounge") {
      // Sports, Music & Culture Lounge — 6 distinct themed zone carpets!
      const zones: [number, number, number, number, number, number][] = [
        [5.5, 5.8, 6.2, 4.2, 0xf43f5e, 0.16],   // Music (Hip-Hop, Rock, Indie)
        [13.5, 5.8, 6.2, 4.2, 0xfbbf24, 0.18],  // Masala Chai
        [21.5, 5.8, 6.2, 4.2, 0x22c55e, 0.22],  // Cricket turf
        [5.5, 10.8, 6.2, 4.2, 0x38bdf8, 0.16],  // Mountains & Travel
        [13.5, 10.8, 6.2, 4.4, 0x3b82f6, 0.2],  // PlayStation Gaming
        [21.5, 10.8, 6.2, 4.2, 0xec4899, 0.18], // Anime & Sci-Fi
      ];
      zones.forEach(([zx, zy, zw, zh, col, al]) => {
        this.add.rectangle(TILE_SIZE * zx, TILE_SIZE * zy, TILE_SIZE * zw, TILE_SIZE * zh, col, al).setStrokeStyle(1, col, 0.55).setDepth(1);
      });
      // Warm lounge string-lights along ceiling line
      for (let lx = 4; lx <= bp.cols - 4; lx += 3) {
        this.add.circle(lx * TILE_SIZE, TILE_SIZE * 2.5, 2.4, 0xfde047, 0.9).setDepth(450);
        this.add.image(lx * TILE_SIZE, TILE_SIZE * 2.5, "fx_glow").setTint(0xfbbf24).setScale(1.4).setAlpha(0.26).setBlendMode(Phaser.BlendModes.ADD).setDepth(1.9);
      }
    } else {
      // Cozy Contact Cafe with warm string lights, espresso bar mat & table seating rugs!
      this.add.rectangle(TILE_SIZE * 13.5, TILE_SIZE * 5.6, TILE_SIZE * 10.5, TILE_SIZE * 3.8, 0x78350f, 0.22).setStrokeStyle(1.2, 0xd97706, 0.55).setDepth(1);
      this.add.rectangle(TILE_SIZE * 7.5, TILE_SIZE * 10.5, TILE_SIZE * 8.2, TILE_SIZE * 4.2, 0x059669, 0.14).setStrokeStyle(1, 0x34d399, 0.4).setDepth(1);
      this.add.rectangle(TILE_SIZE * 19.5, TILE_SIZE * 10.5, TILE_SIZE * 8.2, TILE_SIZE * 4.2, 0x059669, 0.14).setStrokeStyle(1, 0x34d399, 0.4).setDepth(1);
      for (let lx = 4; lx <= bp.cols - 4; lx += 3) {
        this.add.circle(lx * TILE_SIZE, TILE_SIZE * 2.4, 2.4, 0xfef08a, 0.92).setDepth(450);
        this.add.image(lx * TILE_SIZE, TILE_SIZE * 2.4, "fx_glow").setTint(0xfbbf24).setScale(1.5).setAlpha(0.26).setBlendMode(Phaser.BlendModes.ADD).setDepth(1.9);
      }
    }
  }

  private renderWalls(bp: InteriorBlueprint, roomW: number, roomH: number) {
    this.add.rectangle(roomW / 2, TILE_SIZE, roomW, TILE_SIZE * 2, bp.wallHex).setDepth(1);
    this.add.rectangle(roomW / 2, 4, roomW, 8, bp.wallTopHex).setDepth(2);
    // Crisp wall-floor baseboard & ambient occlusion along ALL 4 walls
    this.add.rectangle(roomW / 2, TILE_SIZE * 2 + 3, roomW - TILE_SIZE * 2, 6, 0x000000, 0.24).setDepth(1.2);
    this.add.rectangle(roomW / 2, TILE_SIZE * 2 - 1, roomW - TILE_SIZE * 2, 2, 0xf8fafc, 0.26).setDepth(1.5);
    this.add.rectangle(TILE_SIZE + 2, roomH / 2, 4, roomH - TILE_SIZE * 2, 0x000000, 0.16).setDepth(1.2);
    this.add.rectangle(roomW - TILE_SIZE - 2, roomH / 2, 4, roomH - TILE_SIZE * 2, 0x000000, 0.16).setDepth(1.2);

    // Subtle corner architectural pilasters
    [TILE_SIZE, roomW - TILE_SIZE].forEach((cx) => {
      this.add.rectangle(cx, TILE_SIZE + 2, 6, TILE_SIZE * 2 + 2, bp.wallTopHex, 0.9).setDepth(2.2);
    });

    // Bottom wall frame with doorway trim jambs (Ground Floor only!)
    for (let c = 0; c < bp.cols; c++) {
      if (this.floor === 1 && c === bp.exitTile.x) {
        // Subtle timber doorway frame flanking the exit
        this.add.rectangle(c * TILE_SIZE + 1, (bp.rows - 1) * TILE_SIZE + TILE_SIZE / 2, 2.5, TILE_SIZE, 0xd9a066).setDepth(2);
        this.add.rectangle((c + 1) * TILE_SIZE - 1, (bp.rows - 1) * TILE_SIZE + TILE_SIZE / 2, 2.5, TILE_SIZE, 0xd9a066).setDepth(2);
        continue;
      }
      this.add
        .rectangle(c * TILE_SIZE + TILE_SIZE / 2, (bp.rows - 1) * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, bp.wallTopHex)
        .setDepth(1);
    }
    this.add.rectangle(TILE_SIZE / 2, roomH / 2, TILE_SIZE, roomH, bp.wallTopHex).setDepth(1);
    this.add.rectangle(roomW - TILE_SIZE / 2, roomH / 2, TILE_SIZE, roomH, bp.wallTopHex).setDepth(1);

    // North-wall windows tailored per building + real sunlit shafts onto the floor!
    if (bp.theme === "concierge") {
      [0.24, 0.76].forEach((frac) => {
        this.add.rectangle(roomW * frac, TILE_SIZE, 64, 18, 0x7dd3fc, 0.48).setStrokeStyle(1.5, 0xe0f2fe, 0.92).setDepth(2);
        this.add.rectangle(roomW * frac, TILE_SIZE, 1.5, 18, 0xe0f2fe, 0.7).setDepth(2.1);
        this.add.rectangle(roomW * frac + 8, TILE_SIZE * 4.2, 54, 48, 0xfef9c3, 0.08).setDepth(1.05);
      });
    } else if (bp.theme === "arcade") {
      this.add.rectangle(roomW / 2, TILE_SIZE * 0.35, roomW - TILE_SIZE * 2, 3, 0xec4899, 0.92).setDepth(2);
      this.add.rectangle(roomW / 2, TILE_SIZE * 1.85, roomW - TILE_SIZE * 2, 2.5, 0x38bdf8, 0.92).setDepth(2);
    } else {
      [2.6, bp.cols - 2.6].forEach((wx) => {
        this.add
          .rectangle(wx * TILE_SIZE, TILE_SIZE, 30, 15, bp.theme === "cyber" ? 0x38bdf8 : 0x7dd3fc, 0.42)
          .setStrokeStyle(1.5, 0xf8fafc, 0.85)
          .setDepth(2);
        this.add.rectangle(wx * TILE_SIZE, TILE_SIZE, 1.2, 15, 0xf8fafc, 0.65).setDepth(2.1);
        // Subtle sunlit window patch on the floor right below!
        this.add.rectangle(wx * TILE_SIZE + 5, TILE_SIZE * 3.6, 26, 28, 0xfef9c3, 0.08).setDepth(1.05);
      });
    }

    // Wall clock positioned cleanly on solid wall (never overlapping north windows!)
    if (this.textures.exists("int_clock")) {
      const clockXFrac = bp.theme === "concierge" ? 0.105 : bp.theme === "arcade" ? 0.14 : 0.192;
      this.add.image(roomW * clockXFrac, TILE_SIZE + 1, "int_clock").setScale(HD_DISPLAY_INV).setOrigin(0.5).setDepth(2.6);
    }

    // Thematic wall artwork (skip on arcade; place chalkboard menu cleanly in Contact Cafe!)
    if (bp.theme === "office" || bp.theme === "cyber" || bp.theme === "gallery") {
      this.add.image(roomW * 0.28, TILE_SIZE + 1, "int_whiteboard").setScale(HD_DISPLAY_INV).setOrigin(0.5).setDepth(2.5);
      if (bp.theme !== "office" || this.floor === 1) {
        this.add.image(roomW * 0.72, TILE_SIZE + 1, "int_whiteboard").setScale(HD_DISPLAY_INV).setOrigin(0.5).setDepth(2.5);
      }
    } else if (bp.theme === "concierge" && this.textures.exists("int_menu_board")) {
      // Chalkboard menu centered neatly behind the espresso bar, clear of subtitle, windows & Barista tag!
      this.add.image(roomW * 0.52, TILE_SIZE * 3.1, "int_menu_board").setScale(HD_DISPLAY_INV * 0.78).setOrigin(0.5).setDepth(2.6);
    } else if (bp.theme !== "arcade" && bp.theme !== "concierge") {
      this.add.image(roomW * 0.28, TILE_SIZE + 1, "int_plaque").setScale(HD_DISPLAY_INV).setOrigin(0.5).setDepth(2.5);
      this.add.image(roomW * 0.72, TILE_SIZE + 1, "int_plaque").setScale(HD_DISPLAY_INV).setOrigin(0.5).setDepth(2.5);
    }

    // Room Header Banner cleanly centered on north wall showing exact floor!
    this.add
      .text(roomW / 2, TILE_SIZE - 1, this.activeFloor.title.toUpperCase(), makeLabelStyle("rgba(15,23,42,0.92)", "#ffffff", "9px"))
      .setOrigin(0.5)
      .setDepth(500);
    this.add
      .text(roomW / 2, TILE_SIZE * 2 + 8, this.activeFloor.subtitle, makeLabelStyle("rgba(15,23,42,0.68)", "#e2e8f0", "5.8px"))
      .setOrigin(0.5)
      .setDepth(4);
  }

  private addSteamSource(x: number, y: number) {
    const count = this.isTouch ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const r = this.add.rectangle(x, y, 2.2, 2.2, 0xf8fafc, 0).setDepth(855);
      this.steamPuffs.push({ rect: r, baseX: x + i * 2.4, baseY: y, phase: i * 0.5 });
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
    this.keyBack = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.BACKSPACE);

    const isTyping = () => {
      const el = document.activeElement;
      return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
    };
    this.keyE.on("down", () => {
      if (!isTyping()) this.tryInteract();
    });
    this.keySpace.on("down", () => {
      if (!isTyping()) this.tryInteract();
    });
    this.keyBack.on("down", () => {
      if (!this.pausedByModal && !isTyping()) this.exitToCity();
    });

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.pausedByModal || this.isSwitchingFloor) return;
      if (pointer.event && pointer.event.target !== this.game.canvas) return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const tx = Math.floor(worldPt.x / TILE_SIZE);
      const ty = Math.floor(worldPt.y / TILE_SIZE);

      this.pendingInteractAfterWalk = null;
      let goal: GridPoint = { x: tx, y: ty };

      const clickedStation = this.activeFloor.stations.find(
        (s) => Math.hypot(s.tileX - tx, s.tileY - ty) <= 1.3
      );
      const clickedNpc = this.activeFloor.npcs.find(
        (n) => Math.hypot(n.tileX - tx, n.tileY - ty) <= 1.3
      );

      if (clickedStation) {
        goal = { x: clickedStation.tileX, y: clickedStation.tileY + 1 };
        this.pendingInteractAfterWalk = {
          kind: "station",
          id: clickedStation.id,
          label: clickedStation.prompt,
          station: clickedStation,
        };
      } else if (clickedNpc) {
        goal = { x: clickedNpc.tileX, y: clickedNpc.tileY + 1 };
        this.pendingInteractAfterWalk = {
          kind: "npc",
          id: clickedNpc.id,
          label: `Talk to ${clickedNpc.name}`,
          npc: clickedNpc,
        };
      } else if (
        this.floor === 1 &&
        Math.hypot(this.blueprint.exitTile.x - tx, this.blueprint.exitTile.y - ty) <= 1.4
      ) {
        goal = { ...this.blueprint.exitTile };
        this.pendingInteractAfterWalk = { kind: "exit", id: "exit", label: "Exit to Map" };
      }

      const start: GridPoint = {
        x: Math.floor(this.playerX / TILE_SIZE),
        y: Math.floor(this.playerY / TILE_SIZE),
      };
      this.movePath = findPath(start, goal, this.blueprint.cols, this.blueprint.rows, (x, y) =>
        this.isWalkable(x, y)
      );
      if (this.movePath.length > 0) {
        const last = this.movePath[this.movePath.length - 1];
        this.pathMarker.setPosition(last.x * TILE_SIZE + TILE_SIZE / 2, last.y * TILE_SIZE + TILE_SIZE / 2);
        this.pathMarker.setVisible(true);
        retroAudio.click();
      }
    });
  }

  private setupEventBridge() {
    this.unsubs.push(
      eventBus.on("world:exitBuilding", () => this.exitToCity()),
      eventBus.on("world:teleport", (zoneId) => {
        this.scene.start("WorldScene", { spawnZoneId: zoneId });
      }),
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
      eventBus.on("skills:returnToF1", () => {
        if (this.zoneId === "skills" && this.elevatorDoors) {
          this.playElevatorArrival();
        }
      }),
      eventBus.on("interior:requestFloor", ({ zoneId, floor }) => {
        if (zoneId === this.zoneId && floor !== this.floor && this.blueprint.upperFloor) {
          this.switchFloor(floor, true);
        }
      }),
      eventBus.on("interior:openStation", (stationId) => {
        if (this.pausedByModal || this.isSwitchingFloor) return;
        const st = this.activeFloor.stations.find((s) => s.id === stationId);
        if (!st) return;
        if (st.action.kind === "floor") {
          this.switchFloor(st.action.targetFloor);
          return;
        }
        retroAudio.interact();
        if (st.action.kind === "chai") {
          retroAudio.chai();
          eventBus.emit("chai:drunk");
          return;
        }
        eventBus.emit("interact:triggered", {
          kind: "station",
          id: st.id,
          label: st.prompt,
          station: st,
        });
      })
    );
  }

  private applyTheme(theme: ThemeMode) {
    if (theme === "light") {
      this.themeOverlay.setFillStyle(0xffd699, 0.045);
      if (this.vignetteOverlay) this.vignetteOverlay.setAlpha(0.34);
      this.cameras.main.setBackgroundColor("#182032");
    } else {
      this.themeOverlay.setFillStyle(0x0b1026, 0.28);
      if (this.vignetteOverlay) this.vignetteOverlay.setAlpha(0.58);
      this.cameras.main.setBackgroundColor("#050814");
    }
  }

  private updateCameraZoom() {
    const w = this.scale.width;
    const h = this.scale.height;
    this.isTouch = isCompactOrTouch();
    if (this.vignetteOverlay) {
      this.vignetteOverlay.setPosition(w / 2, h / 2);
      this.vignetteOverlay.setDisplaySize(w * 1.15, h * 1.15);
    }
    const roomW = this.blueprint.cols * TILE_SIZE;
    const roomH = this.blueprint.rows * TILE_SIZE;
    const isDesktopHud = w >= 768 && h >= 540;
    const isPortraitMobile = !isDesktopHud && h > w;
    const camera = this.cameras.main;

    if (!isDesktopHud && this.isTouch) {
      // Give touch players a readable, player-centered view of the room.
      const top = isPortraitMobile ? 84 : 90;
      const bottom = isPortraitMobile ? (this.zoneId === "work" ? 144 : 250) : 96;
      const viewHeight = Math.max(100, h - top - bottom);
      const zoom = Math.max(2.1, w / roomW, viewHeight / roomH);
      camera.setViewport(0, top, w, viewHeight);
      camera.setZoom(zoom);
      camera.setBounds(0, 0, roomW, roomH);
      camera.centerOn(this.player.x, this.player.y);
      camera.startFollow(this.player, true, 0.12, 0.12);
      return;
    }

    camera.stopFollow();
    camera.removeBounds();
    camera.setViewport(0, 0, w, h);
    const leftPad = isDesktopHud ? 216 : 0;
    const rightPad = isDesktopHud ? 12 : 0;
    const topPad = isDesktopHud ? 48 : isPortraitMobile ? 84 : 118;
    const bottomPad = isDesktopHud ? 68 : isPortraitMobile ? 250 : 96;
    const usableW = Math.max(200, w - leftPad - rightPad);
    const usableH = Math.max(160, h - topPad - bottomPad);
    // True width 100%, height auto between HUD margins (clamp vertically only if room would clip top/bottom)
    const widthZoom = usableW / roomW;
    const heightZoom = usableH / roomH;
    const zoom = Math.min(widthZoom, heightZoom);
    camera.setZoom(zoom);
    const safeCenterX = leftPad + usableW / 2;
    const safeCenterY = topPad + usableH / 2;
    camera.centerOn(
      roomW / 2 - (safeCenterX - w / 2) / zoom,
      roomH / 2 - (safeCenterY - h / 2) / zoom
    );
  }

  private isWalkable(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.blueprint.cols || ty >= this.blueprint.rows) return false;
    return !this.solidGrid[ty][tx];
  }

  private canOccupy(wx: number, wy: number): boolean {
    const r = 5.0;
    const checks = [
      [wx, wy - 2],
      [wx - r, wy - 5],
      [wx + r, wy - 5],
      [wx - r, wy + 2],
      [wx + r, wy + 2],
    ];
    return checks.every(([x, y]) =>
      this.isWalkable(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE))
    );
  }

  private findNearest(): InteractablePayload | null {
    const ptx = this.playerX / TILE_SIZE;
    const pty = this.playerY / TILE_SIZE;

    for (const st of this.activeFloor.stations) {
      if (Math.hypot(st.tileX + 0.5 - ptx, st.tileY + 0.5 - pty) < 2.1) {
        return {
          kind: "station",
          id: st.id,
          label: formatActionPrompt(st.prompt, this.isTouch),
          station: st,
        };
      }
    }

    for (const n of this.activeFloor.npcs) {
      if (Math.hypot(n.tileX + 0.5 - ptx, n.tileY + 0.5 - pty) < 1.9) {
        return { kind: "npc", id: n.id, label: `Talk to ${n.name}`, npc: n as NpcDefinition };
      }
    }

    if (this.floor === 1) {
      const ex = this.blueprint.exitTile.x + 0.5;
      const ey = this.blueprint.exitTile.y + 0.5;
      if (Math.hypot(ex - ptx, ey - pty) < 1.65) {
        return { kind: "exit", id: "exit", label: "Exit to Map" };
      }
    }
    return null;
  }

  private playElevatorArrival() {
    const doors = this.elevatorDoors;
    if (!doors) return;
    this.isSwitchingFloor = true;
    const exitX = doors.centerX - TILE_SIZE * 1.5;
    const exitY = doors.centerY + 4;
    this.playerX = doors.centerX;
    this.playerY = doors.centerY;
    this.player.setPosition(doors.centerX, doors.centerY).setAlpha(0.2);
    this.heroRing.setVisible(false);
    this.heroArrow.setVisible(false);
    retroAudio.warp();

    // 1. Open doors -> 2. Step MC out -> 3. Close doors
    this.tweens.add({ targets: doors.left, x: doors.centerX - 14.2, duration: 220, ease: "Power2" });
    this.tweens.add({
      targets: doors.right,
      x: doors.centerX + 14.2,
      duration: 220,
      ease: "Power2",
      onComplete: () => {
        this.player.setAlpha(1).setTexture("player_left_0");
        this.tweens.add({
          targets: this.player,
          x: exitX,
          y: exitY,
          duration: 260,
          ease: "Sine.easeOut",
          onComplete: () => {
            this.playerX = exitX;
            this.playerY = exitY;
            this.facing = "left";
            this.heroRing.setPosition(exitX, exitY + 1).setVisible(true);
            this.heroArrow.setPosition(exitX, exitY - 31).setVisible(true);
            this.tweens.add({ targets: doors.left, x: doors.centerX - 4.8, duration: 220, ease: "Power2" });
            this.tweens.add({
              targets: doors.right,
              x: doors.centerX + 4.8,
              duration: 220,
              ease: "Power2",
              onComplete: () => {
                this.isSwitchingFloor = false;
                this.stairCooldownUntil = Date.now() + 900;
              },
            });
          },
        });
      },
    });
  }

  private switchFloor(targetFloor: 1 | 2, remote = false) {
    if (this.isSwitchingFloor) return;
    this.isSwitchingFloor = true;
    const doors = remote ? null : this.elevatorDoors;
    const finishTransition = () => {
      retroAudio.warp();
      // Skills Floor 2 is a dedicated full-floor Skills view (NOT a popup modal!)
      if (this.zoneId === "skills" && targetFloor === 2) {
        this.isSwitchingFloor = false;
        this.stairCooldownUntil = Date.now() + 900;
        eventBus.emit("skills:floorOpen", true);
        return;
      }
      this.cameras.main.fadeOut(160, 12, 16, 28);
      this.time.delayedCall(160, () => {
        this.scene.restart({ zoneId: this.zoneId, floor: targetFloor, viaElevator: Boolean(this.elevatorDoors) });
      });
    };

    if (!doors) {
      finishTransition();
      return;
    }

    // Full elevator sequence: open doors -> walk MC in -> close doors -> transition!
    this.movePath = [];
    this.pendingInteractAfterWalk = null;
    this.pathMarker.setVisible(false);
    this.heroRing.setVisible(false);
    this.heroArrow.setVisible(false);
    retroAudio.click();

    this.tweens.add({ targets: doors.left, x: doors.centerX - 14.2, duration: 220, ease: "Power2" });
    this.tweens.add({
      targets: doors.right,
      x: doors.centerX + 14.2,
      duration: 220,
      ease: "Power2",
      onComplete: () => {
        this.player.setTexture("player_right_0");
        this.tweens.add({
          targets: this.player,
          x: doors.centerX,
          y: doors.centerY,
          alpha: 0.25,
          duration: 260,
          ease: "Sine.easeIn",
          onComplete: () => {
            this.tweens.add({ targets: doors.left, x: doors.centerX - 4.8, duration: 220, ease: "Power2" });
            this.tweens.add({
              targets: doors.right,
              x: doors.centerX + 4.8,
              duration: 220,
              ease: "Power2",
              onComplete: finishTransition,
            });
          },
        });
      },
    });
  }

  private tryInteract() {
    if (this.pausedByModal || this.isSwitchingFloor) return;
    const near = this.findNearest();
    if (!near) return;
    if (near.kind === "exit") {
      this.exitToCity();
      return;
    }
    if (near.station?.action.kind === "floor") {
      this.switchFloor(near.station.action.targetFloor);
      return;
    }
    retroAudio.interact();
    if (near.station?.action.kind === "chai") {
      retroAudio.chai();
      eventBus.emit("chai:drunk");
      return;
    }
    eventBus.emit("interact:triggered", near);
  }

  private exitToCity() {
    if (this.isExiting || this.isSwitchingFloor) return;
    this.isExiting = true;
    retroAudio.warp();
    this.cameras.main.fadeOut(140, 12, 16, 28);
    this.time.delayedCall(140, () => {
      eventBus.emit("interior:changed", null);
      this.scene.start("WorldScene", { spawnZoneId: this.zoneId });
    });
  }

  update(_time: number, deltaMs: number) {
    const dt = Math.min(deltaMs / 1000, 0.05);
    const roomW = this.blueprint.cols * TILE_SIZE;
    const roomH = this.blueprint.rows * TILE_SIZE;

    // Gentle indoor NPC animation (preserves each NPC's facing axis!)
    this.npcAnimTimer += dt;
    if (this.npcAnimTimer > 0.55) {
      this.npcAnimTimer = 0;
      this.npcFrame = 1 - this.npcFrame;
      this.npcSprites.forEach((s) => {
        const dirKey = `${s.spriteBase}_${s.facing}_${this.npcFrame}`;
        s.sprite.setTexture(this.textures.exists(dirKey) ? dirKey : `${s.spriteBase}_${this.npcFrame}`);
      });
    }

    // Subtle rising steam curls (espresso machines, hot mugs, masala chai kettle)
    for (const p of this.steamPuffs) {
      p.phase = (p.phase + dt * 0.65) % 1;
      p.rect.y = p.baseY - p.phase * 11;
      p.rect.x = p.baseX + Math.sin(p.phase * Math.PI * 2) * 2.0;
      p.rect.setAlpha(Math.sin(p.phase * Math.PI) * 0.42);
    }

    // Floating dust motes / arcade sparkles
    for (const m of this.motes) {
      m.rect.x += m.vx * dt;
      m.rect.y += m.vy * dt;
      if (m.rect.y < TILE_SIZE * 2.2) {
        m.rect.y = roomH - TILE_SIZE * 1.5;
        m.rect.x = TILE_SIZE * 2 + Math.random() * (roomW - TILE_SIZE * 4);
      }
    }
    if (Math.random() < dt * 2.5) {
      this.ledDots.forEach((led) => led.setAlpha(Math.random() < 0.35 ? 0.35 : 1));
    }

    if (this.pausedByModal || this.isSwitchingFloor) return;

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
            if (p.kind === "exit") {
              this.exitToCity();
              return;
            }
            if (p.station?.action.kind === "floor") {
              this.switchFloor(p.station.action.targetFloor);
              return;
            }
            retroAudio.interact();
            if (p.station?.action.kind === "chai") {
              retroAudio.chai();
              eventBus.emit("chai:drunk");
            } else {
              eventBus.emit("interact:triggered", p);
            }
          }
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    if (Math.hypot(vx, vy) > 0.05) {
      const mag = Math.hypot(vx, vy);
      if (mag > 1) {
        vx /= mag;
        vy /= mag;
      }
      const speed = ROOM_SPEED * (this.keyShift?.isDown || this.mobileSprint ? 1.48 : 1);
      const nextX = this.playerX + vx * speed * dt;
      const nextY = this.playerY + vy * speed * dt;
      if (this.canOccupy(nextX, this.playerY)) this.playerX = nextX;
      if (this.canOccupy(this.playerX, nextY)) this.playerY = nextY;

      this.player.setPosition(this.playerX, this.playerY);
      this.player.setDepth(this.playerY);
      this.heroRing.setPosition(this.playerX, this.playerY + 1);
      this.heroRing.setDepth(this.playerY - 2);
      this.heroArrow.setPosition(this.playerX, this.playerY - 31 + Math.sin(this.time.now * 0.006) * 1.6);

      // Walkable stairs: stepping onto a staircase transitions smoothly straight to the next floor!
      if (!this.isSwitchingFloor && !this.isExiting && Date.now() > this.stairCooldownUntil) {
        const ptx = Math.floor(this.playerX / TILE_SIZE);
        const pty = Math.floor(this.playerY / TILE_SIZE);
        const stair = this.activeFloor.stations.find(
          (st) =>
            st.action.kind === "floor" &&
            st.tileX === ptx &&
            st.tileY === pty
        );
        if (stair && stair.action.kind === "floor") {
          this.switchFloor(stair.action.targetFloor);
          return;
        }
      }

      if (Math.abs(vx) > Math.abs(vy)) this.facing = vx > 0 ? "right" : "left";
      else this.facing = vy > 0 ? "down" : "up";

      this.walkAnimTimer += dt;
      if (this.walkAnimTimer > 0.13) {
        this.walkAnimTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 4;
      }
      this.stepSoundTimer += dt;
      if (this.stepSoundTimer > 0.28) {
        this.stepSoundTimer = 0;
        retroAudio.step();
      }
    } else {
      this.walkFrame = 0;
    }

    this.player.setTexture(`player_${this.facing}_${this.walkFrame}`);

    const near = this.findNearest();
    this.stationPrompts.forEach((txt, id) => {
      txt.setVisible(near?.kind === "station" && near.id === id);
    });
    this.npcPrompts.forEach((txt, id) => {
      txt.setVisible(near?.kind === "npc" && near.id === id);
    });
    this.exitPrompt.setVisible(this.floor === 1 && near?.kind === "exit");

    const nearKey = near ? `${near.kind}:${near.id}` : "";
    if (nearKey !== this.lastInteractKey) {
      this.lastInteractKey = nearKey;
      eventBus.emit("interact:available", near);
    }
  }
}
