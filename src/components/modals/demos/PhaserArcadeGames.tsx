"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import type * as PhaserType from "phaser";

export type PhaserMiniGameKind = "shooter" | "flapper" | "platformer";

const WIDTH = 800;
const HEIGHT = 600;

function getHighScore(key: string): number {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem(key) || "0") || 0;
}

function setHighScore(key: string, val: number) {
  if (typeof window === "undefined") return;
  const prev = getHighScore(key);
  if (val > prev) window.localStorage.setItem(key, String(val));
}

function mix(low: number, high: number, amount: number) {
  return low + ((high - low) * amount) / 100;
}

/** Generate crisp offline pixel-art textures & parallax backdrops inside Phaser 3. */
function buildArcadeTextures(scene: PhaserType.Scene) {
  if (!scene.textures.exists("arc_block")) {
    const g = scene.add.graphics();
    g.fillStyle(0xffffff).fillRect(0, 0, 32, 32);
    g.fillStyle(0x000000, 0.14).fillRect(0, 6, 32, 18);
    g.fillStyle(0x000000, 0.34).fillRect(0, 24, 32, 8);
    g.lineStyle(2, 0x000000, 0.55).strokeRect(1, 1, 30, 30);
    g.generateTexture("arc_block", 32, 32);
    g.clear();

    const points: PhaserType.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 7 : 15;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      points.push({ x: 16 + Math.cos(a) * r, y: 16 + Math.sin(a) * r } as PhaserType.Math.Vector2);
    }
    g.fillStyle(0xffffff).fillPoints(points, true);
    g.lineStyle(2, 0x000000, 0.5).strokePoints(points, true);
    g.generateTexture("arc_star", 32, 32);
    g.clear();

    g.fillStyle(0xffffff).fillCircle(8, 8, 7);
    g.generateTexture("arc_dot", 16, 16);
    g.destroy();
  }

  // Crisp pixel heart sprites for lives HUD
  if (!scene.textures.exists("arc_heart_full")) {
    const drawHeart = (key: string, fill: string, shine: string) => {
      const c = document.createElement("canvas");
      c.width = 11;
      c.height = 10;
      const ctx = c.getContext("2d")!;
      const rows = [
        "01110001110",
        "11111011111",
        "11111111111",
        "11111111111",
        "11111111111",
        "01111111110",
        "00111111100",
        "00011111000",
        "00001110000",
        "00000100000",
      ];
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] === "1") {
            ctx.fillStyle = fill;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      });
      ctx.fillStyle = shine;
      ctx.fillRect(2, 2, 2, 1);
      ctx.fillRect(2, 3, 1, 1);
      scene.textures.addCanvas(key, c);
    };
    drawHeart("arc_heart_full", "#f43f5e", "#fecdd3");
    drawHeart("arc_heart_empty", "#334155", "#475569");
  }

  // Hero Ship (29x29)
  if (!scene.textures.exists("arc_ship")) {
    const c = document.createElement("canvas");
    c.width = 29;
    c.height = 29;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#5df0ff";
    ctx.fillRect(13, 2, 3, 5);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(11, 7, 7, 13);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(12, 9, 5, 5);
    ctx.fillStyle = "#6366f1";
    ctx.fillRect(4, 15, 7, 7);
    ctx.fillRect(18, 15, 7, 7);
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(3, 18, 2, 6);
    ctx.fillRect(24, 18, 2, 6);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(11, 21, 7, 4);
    ctx.fillStyle = "#f97316";
    ctx.fillRect(13, 25, 3, 3);
    scene.textures.addCanvas("arc_ship", c);
  }

  // Hero UFO (24x21)
  if (!scene.textures.exists("arc_ufo")) {
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 21;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(7, 3, 10, 6);
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(9, 4, 4, 3);
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(3, 9, 18, 5);
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(1, 11, 22, 3);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(4, 12, 2, 2);
    ctx.fillRect(11, 12, 2, 2);
    ctx.fillRect(18, 12, 2, 2);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(6, 15, 12, 2);
    scene.textures.addCanvas("arc_ufo", c);
  }

  // Hero Dude 9-frame spritesheet (32x48 each, 288x48 total)
  if (!scene.textures.exists("arc_dude")) {
    const c = document.createElement("canvas");
    c.width = 32 * 9;
    c.height = 48;
    const ctx = c.getContext("2d")!;
    for (let f = 0; f < 9; f++) {
      const ox = f * 32;
      const dir = f < 4 ? -1 : f > 4 ? 1 : 0;
      const step = f % 2 === 0 ? 2 : -2;
      // Head + visor
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(ox + 10, 6, 12, 11);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(ox + 9, 3, 14, 5);
      ctx.fillStyle = "#0f172a";
      const eyeX = dir < 0 ? 11 : dir > 0 ? 17 : 13;
      ctx.fillRect(ox + eyeX, 10, 3, 3);
      if (dir === 0) ctx.fillRect(ox + 18, 10, 3, 3);
      // Body
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(ox + 9, 17, 14, 15);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(ox + 12, 19, 8, 6);
      // Arms
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(ox + 5, 18 + (dir !== 0 ? step : 0), 4, 10);
      ctx.fillRect(ox + 23, 18 - (dir !== 0 ? step : 0), 4, 10);
      // Legs
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(ox + 10, 32, 5, 12 + (dir !== 0 ? step : 0));
      ctx.fillRect(ox + 17, 32, 5, 12 - (dir !== 0 ? step : 0));
    }
    scene.textures.addSpriteSheet("arc_dude", c as unknown as HTMLImageElement, {
      frameWidth: 32,
      frameHeight: 48,
    });
  }

  // Alien Baddie (24x24)
  if (!scene.textures.exists("arc_baddie")) {
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 24;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(5, 4, 14, 12);
    ctx.fillStyle = "#a855f7";
    ctx.fillRect(3, 8, 18, 8);
    ctx.fillRect(4, 16, 4, 4);
    ctx.fillRect(10, 16, 4, 4);
    ctx.fillRect(16, 16, 4, 4);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(7, 9, 3, 4);
    ctx.fillRect(14, 9, 3, 4);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(8, 10, 2, 2);
    ctx.fillRect(15, 10, 2, 2);
    scene.textures.addCanvas("arc_baddie", c);
  }

  // Space backdrop
  if (!scene.textures.exists("arc_bg_space")) {
    const c = document.createElement("canvas");
    c.width = WIDTH;
    c.height = HEIGHT;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    g.addColorStop(0, "#050714");
    g.addColorStop(0.55, "#0f102b");
    g.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    for (let i = 0; i < 95; i++) {
      ctx.fillStyle = i % 5 === 0 ? "#5df0ff" : i % 3 === 0 ? "#c4b5fd" : "#ffffff";
      ctx.globalAlpha = 0.35 + ((i * 17) % 65) / 100;
      const sx = (i * 97 + 43) % WIDTH;
      const sy = (i * 61 + 19) % HEIGHT;
      ctx.fillRect(sx, sy, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
    }
    ctx.globalAlpha = 1;
    scene.textures.addCanvas("arc_bg_space", c);
  }

  // Night city backdrop
  if (!scene.textures.exists("arc_bg_city")) {
    const c = document.createElement("canvas");
    c.width = WIDTH;
    c.height = HEIGHT;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    g.addColorStop(0, "#090d1f");
    g.addColorStop(0.7, "#1e1b4b");
    g.addColorStop(1, "#3b0764");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(660, 110, 38, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 14; i++) {
      const bx = i * 62;
      const bh = 120 + ((i * 73) % 190);
      ctx.fillStyle = i % 2 === 0 ? "#111827" : "#1e1b4b";
      ctx.fillRect(bx, HEIGHT - bh, 56, bh);
      ctx.fillStyle = i % 3 === 0 ? "#ff5fae" : "#fde047";
      for (let wy = HEIGHT - bh + 18; wy < HEIGHT - 44; wy += 24) {
        if ((wy + i) % 5 !== 0) ctx.fillRect(bx + 12, wy, 10, 12);
        if ((wy + i) % 4 !== 0) ctx.fillRect(bx + 32, wy, 10, 12);
      }
    }
    scene.textures.addCanvas("arc_bg_city", c);
  }

  // Lava cave backdrop
  if (!scene.textures.exists("arc_bg_lava")) {
    const c = document.createElement("canvas");
    c.width = WIDTH;
    c.height = HEIGHT;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    g.addColorStop(0, "#1c0a09");
    g.addColorStop(0.65, "#450a0a");
    g.addColorStop(1, "#9a3412");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "rgba(251, 146, 60, 0.22)";
    ctx.fillRect(0, HEIGHT - 80, WIDTH, 80);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#fbbf24" : "#fb7185";
      ctx.globalAlpha = 0.4;
      ctx.fillRect((i * 89) % WIDTH, (i * 53) % (HEIGHT - 90), 4, 4);
    }
    ctx.globalAlpha = 1;
    scene.textures.addCanvas("arc_bg_lava", c);
  }
}

export default function PhaserArcadeGames({ game }: { game: PhaserMiniGameKind }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const touchInputRef = useRef<{ move: -1 | 0 | 1; moveY: -1 | 0 | 1; action: boolean }>({
    move: 0,
    moveY: 0,
    action: false,
  });
  const keyStateRef = useRef<{ left: boolean; right: boolean; up: boolean; down: boolean; action: boolean }>({
    left: false,
    right: false,
    up: false,
    down: false,
    action: false,
  });
  const [best, setBest] = useState(0);
  const [roundKey, setRoundKey] = useState(0);

  const storageKey =
    game === "shooter"
      ? "arcade-best-shooter"
      : game === "flapper"
      ? "arcade-best-flapper"
      : "arcade-best-platformer";

  useEffect(() => {
    setBest(getHighScore(storageKey));
  }, [storageKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keyStateRef.current.left = true;
        if (e.key === "ArrowLeft") e.preventDefault();
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keyStateRef.current.right = true;
        if (e.key === "ArrowRight") e.preventDefault();
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        keyStateRef.current.up = true;
        keyStateRef.current.action = true;
        if (e.key === "ArrowUp") e.preventDefault();
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        keyStateRef.current.down = true;
        if (e.key === "ArrowDown") e.preventDefault();
      } else if (e.key === " ") {
        keyStateRef.current.action = true;
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keyStateRef.current.left = false;
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keyStateRef.current.right = false;
      else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        keyStateRef.current.up = false;
        keyStateRef.current.action = false;
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") keyStateRef.current.down = false;
      else if (e.key === " ") keyStateRef.current.action = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      keyStateRef.current = { left: false, right: false, up: false, down: false, action: false };
    };
  }, [game]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let destroyed = false;
    let gameInstance: PhaserType.Game | null = null;
    let view: import("@/game/3d/ArcadeRenderer").ArcadeRenderer | null = null;

    (async () => {
      const Phaser = await import("phaser");
      if (destroyed || !hostRef.current) return;

      const onScoreSync = (score: number) => {
        setHighScore(storageKey, score);
        setBest((prev) => (score > prev ? score : prev));
      };

      class BaseMiniGame extends Phaser.Scene {
        protected score = 0;
        protected lives = 3;
        protected over = false;
        protected safeUntil = 0;
        protected scoreText!: PhaserType.GameObjects.Text;
        protected heartIcons: PhaserType.GameObjects.Image[] = [];
        protected animated = false;
        protected keys!: Record<"left" | "right" | "up" | "down" | "space" | "a" | "d" | "w" | "s", PhaserType.Input.Keyboard.Key>;

        begin(bgKey: string) {
          buildArcadeTextures(this);
          for (const k of ["arc_bg_space", "arc_bg_city", "arc_bg_lava", "arc_ship", "arc_ufo", "arc_dude", "arc_baddie", "arc_heart_full", "arc_heart_empty"]) {
            if (this.textures.exists(k)) {
              this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
            }
          }
          this.add.image(WIDTH / 2, HEIGHT / 2, bgKey).setDisplaySize(WIDTH, HEIGHT).setDepth(-10);

          if (this.anims.exists("dude_left")) this.anims.remove("dude_left");
          if (this.anims.exists("dude_turn")) this.anims.remove("dude_turn");
          if (this.anims.exists("dude_right")) this.anims.remove("dude_right");
          if (this.textures.exists("arc_dude")) {
            this.anims.create({
              key: "dude_left",
              frames: this.anims.generateFrameNumbers("arc_dude", { start: 0, end: 3 }),
              frameRate: 10,
              repeat: -1,
            });
            this.anims.create({
              key: "dude_turn",
              frames: [{ key: "arc_dude", frame: 4 }],
              frameRate: 20,
            });
            this.anims.create({
              key: "dude_right",
              frames: this.anims.generateFrameNumbers("arc_dude", { start: 5, end: 8 }),
              frameRate: 10,
              repeat: -1,
            });
          }

          this.score = 0;
          this.lives = 3;
          this.over = false;
          this.safeUntil = 0;

          const style = {
            fontFamily: "Arial Black, Arial, sans-serif",
            fontSize: "22px",
            color: "#ffffff",
            stroke: "#000000",
            strokeThickness: 5,
          };
          this.scoreText = this.add.text(16, 12, "SCORE 0", style).setDepth(10);
          this.heartIcons = [0, 1, 2].map((i) =>
            this.add
              .image(WIDTH - 16 - (2 - i) * 34, 26, "arc_heart_full")
              .setOrigin(1, 0.5)
              .setScale(2.5)
              .setDepth(10)
          );

          if (this.input.keyboard) {
            this.keys = this.input.keyboard.addKeys(
              { left: "LEFT", right: "RIGHT", up: "UP", down: "DOWN", space: "SPACE", a: "A", d: "D", w: "W", s: "S" },
              false
            ) as Record<"left" | "right" | "up" | "down" | "space" | "a" | "d" | "w" | "s", PhaserType.Input.Keyboard.Key>;
            this.input.keyboard.addCapture("LEFT,RIGHT,UP,DOWN,SPACE");
          }
        }

        fit(sprite: PhaserType.Physics.Arcade.Sprite, size: number) {
          return sprite.setScale(size / Math.max(sprite.width, sprite.height));
        }

        face(hero: PhaserType.Physics.Arcade.Sprite, way: number) {
          if (this.animated) {
            hero.anims.play(way < 0 ? "dude_left" : way > 0 ? "dude_right" : "dude_turn", true);
          } else if (way !== 0) {
            hero.setFlipX(way < 0);
          }
        }

        readControls(player: PhaserType.Physics.Arcade.Sprite) {
          const pointer = this.input.activePointer;
          let move: number = touchInputRef.current.move;
          let moveY: number = touchInputRef.current.moveY;

          if (this.keys?.left?.isDown || this.keys?.a?.isDown || keyStateRef.current.left) move = -1;
          else if (this.keys?.right?.isDown || this.keys?.d?.isDown || keyStateRef.current.right) move = 1;
          else if (move === 0 && pointer.isDown && Math.abs(pointer.worldX - player.x) > 16) {
            move = pointer.worldX < player.x ? -1 : 1;
          }

          if (this.keys?.up?.isDown || this.keys?.w?.isDown || keyStateRef.current.up) moveY = -1;
          else if (this.keys?.down?.isDown || this.keys?.s?.isDown || keyStateRef.current.down) moveY = 1;

          const tapped = pointer.isDown && pointer.getDuration() < 200;
          const action =
            Boolean(this.keys?.up?.isDown || this.keys?.w?.isDown || this.keys?.space?.isDown) ||
            keyStateRef.current.action ||
            touchInputRef.current.action ||
            tapped;

          return { move, moveY, action };
        }

        addScore(points: number, x: number, y: number) {
          this.score += points;
          this.scoreText.setText("SCORE " + this.score);
          onScoreSync(this.score);

          const pop = this.add.text(x, y, "+" + points, {
            fontFamily: "Arial Black, Arial, sans-serif",
            fontSize: "18px",
            color: "#ffffff",
            stroke: "#000000",
            strokeThickness: 4,
          });
          pop.setOrigin(0.5).setDepth(10);
          this.tweens.add({ targets: pop, y: y - 44, alpha: 0, duration: 650, onComplete: () => pop.destroy() });
        }

        burst(x: number, y: number, color: number, count = 12) {
          const sparks = this.add.particles(x, y, "arc_dot", {
            speed: { min: 60, max: 280 },
            lifespan: 520,
            scale: { start: 0.8, end: 0 },
            gravityY: 400,
            tint: color,
            emitting: false,
          });
          sparks.explode(count);
          this.time.delayedCall(700, () => sparks.destroy());
        }

        hurt(hero: PhaserType.Physics.Arcade.Sprite) {
          if (this.over || this.time.now < this.safeUntil) return;
          this.safeUntil = this.time.now + 1200;
          this.lives--;
          this.heartIcons.forEach((icon, i) => {
            icon.setTexture(i < this.lives ? "arc_heart_full" : "arc_heart_empty");
          });
          this.cameras.main.shake(220, 0.012);
          this.burst(hero.x, hero.y, 0xffffff, 16);
          this.tweens.add({ targets: hero, alpha: 0.25, duration: 100, yoyo: true, repeat: 5 });

          if (this.lives <= 0) {
            this.over = true;
            this.physics.pause();
            if (this.animated) hero.anims.pause();
            this.add
              .text(WIDTH / 2, HEIGHT / 2, "GAME OVER", {
                fontFamily: "Arial Black, Arial, sans-serif",
                fontSize: "64px",
                color: "#ffffff",
                stroke: "#000000",
                strokeThickness: 10,
              })
              .setOrigin(0.5)
              .setDepth(10);
            this.time.delayedCall(2000, () => this.scene.restart());
          }
        }
      }

      class ShooterScene extends BaseMiniGame {
        private shotGravity = mix(0, 900, 12);
        private moveSpeed = mix(180, 700, 75);
        private fallSpeed = mix(40, 260, 70);
        private crowd = Math.round(mix(0, 44, 65));
        private hero!: PhaserType.Physics.Arcade.Sprite;
        private shots!: PhaserType.Physics.Arcade.Group;
        private baddies!: PhaserType.Physics.Arcade.Group;

        create() {
          this.begin("arc_bg_space");
          this.physics.world.gravity.y = 0;

          this.add
            .particles(0, -20, "arc_dot", {
              x: { min: 0, max: WIDTH },
              speedY: { min: this.fallSpeed * 2, max: this.fallSpeed * 5 },
              lifespan: 8000,
              scaleX: 0.12,
              scaleY: 1.4,
              alpha: 0.3,
              tint: 0x5df0ff,
              frequency: 70,
            })
            .setDepth(-5);

          this.hero = this.fit(this.physics.add.sprite(WIDTH / 2, 500, "arc_ship"), 60);
          this.hero.setCollideWorldBounds(true);

          this.shots = this.physics.add.group();
          this.baddies = this.physics.add.group();

          this.time.addEvent({ delay: mix(420, 110, 75), loop: true, callback: () => this.fire() });
          this.time.addEvent({ delay: 240, loop: true, callback: () => this.arrive() });

          this.physics.add.overlap(this.shots, this.baddies, (s, b) =>
            this.zap(s as PhaserType.Physics.Arcade.Sprite, b as PhaserType.Physics.Arcade.Sprite)
          );
          this.physics.add.overlap(this.hero, this.baddies, (_h, b) =>
            this.crash(b as PhaserType.Physics.Arcade.Sprite)
          );
        }

        fire() {
          if (this.over) return;
          const shot = this.shots.create(this.hero.x, this.hero.y - 34, "arc_dot").setTint(0x5df0ff) as PhaserType.Physics.Arcade.Sprite;
          shot.setVelocityY(-580);
          (shot.body as PhaserType.Physics.Arcade.Body).gravity.y = this.shotGravity;
        }

        arrive() {
          if (this.over || this.baddies.countActive() >= this.crowd) return;
          const baddie = this.fit(
            this.baddies.create(Phaser.Math.Between(30, WIDTH - 30), -30, "arc_baddie"),
            36
          ) as PhaserType.Physics.Arcade.Sprite & { sway?: number };
          baddie.body?.setSize(14, 14);
          baddie.sway = Math.random() * Math.PI * 2;
          baddie.setVelocityY(this.fallSpeed * Phaser.Math.FloatBetween(0.6, 1.35));
        }

        zap(shot: PhaserType.Physics.Arcade.Sprite, baddie: PhaserType.Physics.Arcade.Sprite) {
          this.addScore(10, baddie.x, baddie.y);
          this.burst(baddie.x, baddie.y, 0xc77dff, 10);
          this.cameras.main.shake(60, 0.004);
          shot.destroy();
          baddie.destroy();
        }

        crash(baddie: PhaserType.Physics.Arcade.Sprite) {
          this.burst(baddie.x, baddie.y, 0xc77dff, 10);
          baddie.destroy();
          this.hurt(this.hero);
        }

        update(time: number) {
          if (this.over) return;
          const { move, moveY } = this.readControls(this.hero);
          this.hero.setVelocityX(move * this.moveSpeed);
          this.hero.setVelocityY(moveY * (this.moveSpeed * 0.72));
          this.hero.y = Phaser.Math.Clamp(this.hero.y, 120, HEIGHT - 48);
          this.hero.setAngle(move * 10);

          for (const obj of this.baddies.getChildren()) {
            const b = obj as PhaserType.Physics.Arcade.Sprite & { sway?: number };
            b.setVelocityX(Math.sin(time / 500 + (b.sway ?? 0)) * 70);
            if (b.y > HEIGHT + 30) b.setY(-30);
          }
          this.shots
            .getChildren()
            .filter((s) => (s as PhaserType.Physics.Arcade.Sprite).y < -20 || (s as PhaserType.Physics.Arcade.Sprite).y > HEIGHT + 20)
            .forEach((s) => s.destroy());
        }
      }

      class FlapperScene extends BaseMiniGame {
        private gap = Math.round(mix(150, 320, 22));
        private scrollSpeed = mix(140, 420, 78);
        private flapSpeed = mix(300, 520, 58);
        private floor = HEIGHT - 32;
        private ground!: PhaserType.GameObjects.TileSprite;
        private hero!: PhaserType.Physics.Arcade.Sprite;
        private columns!: PhaserType.Physics.Arcade.Group;
        private lastGap = 280;
        private pressed = false;
        private scroll = 0;
        private nextColumn = Math.ceil((WIDTH + 8) / 32) * 32;

        create() {
          this.begin("arc_bg_city");
          this.physics.world.gravity.y = 1550;

          this.ground = this.add
            .tileSprite(WIDTH / 2, HEIGHT - 16, WIDTH, 32, "arc_block")
            .setTint(0x8f7fe8)
            .setDepth(1);

          this.hero = this.fit(this.physics.add.sprite(200, 280, "arc_ufo"), 44).setDepth(2);
          this.hero.setVelocityY(-this.flapSpeed);
          this.hero.body?.setSize(this.hero.width * 0.7, this.hero.height * 0.7);

          this.columns = this.physics.add.group({ allowGravity: false, immovable: true });
          this.lastGap = 280;
          this.pressed = false;
          this.scroll = 0;
          this.nextColumn = Math.ceil((WIDTH + 8) / 32) * 32;

          this.physics.add.overlap(this.hero, this.columns, () => this.hurt(this.hero));
        }

        addColumns(left: number) {
          const half = this.gap / 2;
          const aim = Phaser.Math.Clamp(
            Phaser.Math.Between(this.lastGap - 150, this.lastGap + 150),
            60 + half,
            this.floor - 60 - half
          );
          const bottom = this.floor - Math.round((this.floor - aim - half) / 32) * 32;
          const top = bottom - this.gap;
          const middle = bottom - half;
          const x = left + 32 - this.scroll;

          const upper = this.add
            .tileSprite(x, top / 2, 64, top, "arc_block")
            .setTint(0x8f7fe8) as PhaserType.GameObjects.TileSprite & { worldX?: number; cleared?: boolean };
          const lower = this.add
            .tileSprite(x, (bottom + this.floor) / 2, 64, this.floor - bottom, "arc_block")
            .setTint(0x8f7fe8) as PhaserType.GameObjects.TileSprite & { worldX?: number };

          upper.tilePositionY = (32 - (top % 32)) % 32;
          this.columns.addMultiple([upper, lower]);
          upper.worldX = left + 32;
          lower.worldX = left + 32;
          upper.cleared = false;
          this.lastGap = middle;
        }

        update(_time: number, delta: number) {
          if (this.over) return;
          const { action } = this.readControls(this.hero);
          if (action && !this.pressed) this.hero.setVelocityY(-this.flapSpeed);
          this.pressed = action;

          const body = this.hero.body as PhaserType.Physics.Arcade.Body;
          this.hero.setAngle(Phaser.Math.Clamp(body.velocity.y / 14, -25, 40));

          this.scroll += (this.scrollSpeed * delta) / 1000;
          this.ground.tilePositionX = this.scroll;

          while (this.nextColumn < this.scroll + WIDTH + 8) {
            this.addColumns(this.nextColumn);
            this.nextColumn += 270;
          }

          for (const obj of this.columns.getChildren()) {
            const col = obj as PhaserType.GameObjects.TileSprite & { worldX?: number; cleared?: boolean };
            col.x = (col.worldX ?? 0) - this.scroll;
            if (col.cleared === false && col.x + 32 < this.hero.x - 20) {
              col.cleared = true;
              this.addScore(1, this.hero.x, this.hero.y - 40);
            }
          }

          if (this.hero.y < 22) {
            this.hero.setY(22);
            this.hero.setVelocityY(0);
          } else if (body.bottom > this.floor) {
            this.hero.setVelocityY(-this.flapSpeed);
            this.hurt(this.hero);
          }

          this.columns
            .getChildren()
            .filter((c) => (c as PhaserType.GameObjects.TileSprite).x < -40)
            .forEach((c) => c.destroy());
        }
      }

      class PlatformerScene extends BaseMiniGame {
        private jumpSpeed = Math.sqrt(2 * 1100 * mix(150, 420, 20));
        private runSpeed = mix(120, 520, 50);
        private baddieSpeed = mix(40, 220, 50);
        private hero!: PhaserType.Physics.Arcade.Sprite;
        private platforms!: PhaserType.Physics.Arcade.StaticGroup;
        private stars!: PhaserType.Physics.Arcade.Group;
        private baddies!: PhaserType.Physics.Arcade.Group;

        create() {
          this.animated = true;
          this.begin("arc_bg_lava");
          this.physics.world.gravity.y = 1100;

          const plan: [number, number, number][] = [
            [400, 584, 800],
            [150, 454, 220],
            [650, 454, 220],
            [400, 324, 240],
            [130, 194, 200],
            [670, 194, 200],
          ];
          this.platforms = this.physics.add.staticGroup();
          for (const [x, y, width] of plan) {
            const p = this.add.tileSprite(x, y, width, 32, "arc_block").setTint(0xc9764a);
            this.platforms.add(p);
            const body = p.body as PhaserType.Physics.Arcade.StaticBody;
            body.checkCollision.down = false;
            body.checkCollision.left = false;
            body.checkCollision.right = false;
          }

          this.stars = this.physics.add.group({ allowGravity: false });
          for (const [x, y, width] of plan) {
            this.stars.create(x - width / 4, y - 52, "arc_star").setTint(0xffc21a);
            this.stars.create(x + width / 4, y - 52, "arc_star").setTint(0xffc21a);
          }
          this.tweens.add({
            targets: this.stars.getChildren(),
            angle: { from: -16, to: 16 },
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
          });

          this.hero = this.fit(this.physics.add.sprite(60, 520, "arc_dude"), 60);
          this.hero.setCollideWorldBounds(true);
          this.face(this.hero, 0);

          this.baddies = this.physics.add.group({ allowGravity: false });
          const count = Math.round(mix(0, 12, 49));
          for (let i = 0; i < count; i++) {
            const [x, y, width] = plan[i % plan.length];
            const from = i % plan.length === 0 ? 300 : x - width / 2 + 18;
            const to = x + width / 2 - 18;
            const baddie = this.fit(
              this.baddies.create(Phaser.Math.Between(from, to), y - 34, "arc_baddie"),
              36
            ) as PhaserType.Physics.Arcade.Sprite & { from?: number; to?: number; pace?: number };
            baddie.body?.setSize(12, 12);
            baddie.from = from;
            baddie.to = to;
            baddie.pace = this.baddieSpeed * Phaser.Math.FloatBetween(0.7, 1.3) * (i % 2 ? 1 : -1);
            baddie.setVelocityX(baddie.pace);
          }

          this.physics.add.collider(this.hero, this.platforms);
          this.physics.add.overlap(this.hero, this.stars, (_h, s) =>
            this.collect(s as PhaserType.Physics.Arcade.Sprite)
          );
          this.physics.add.overlap(this.hero, this.baddies, (_h, b) =>
            this.meet(b as PhaserType.Physics.Arcade.Sprite)
          );
        }

        collect(star: PhaserType.Physics.Arcade.Sprite) {
          star.disableBody(true, true);
          this.addScore(10, star.x, star.y);
          this.burst(star.x, star.y, 0xffc21a);

          if (this.stars.countActive() === 0) {
            this.addScore(100, WIDTH / 2, HEIGHT / 2);
            this.cameras.main.flash(200);
            this.stars.getChildren().forEach((each) => {
              const st = each as PhaserType.Physics.Arcade.Sprite;
              st.enableBody(true, st.x, st.y, true, true);
            });
            this.baddies.getChildren().forEach((each) => {
              const b = each as PhaserType.Physics.Arcade.Sprite & { pace?: number };
              b.enableBody(false, 0, 0, true, true).setVelocityX(b.pace ?? 80);
            });
          }
        }

        meet(baddie: PhaserType.Physics.Arcade.Sprite) {
          const body = this.hero.body as PhaserType.Physics.Arcade.Body;
          if (body.velocity.y > 0 && body.bottom < baddie.y + 10) {
            baddie.disableBody(true, true);
            this.hero.setVelocityY(-420);
            this.addScore(50, baddie.x, baddie.y);
            this.burst(baddie.x, baddie.y, 0xc77dff, 16);
            this.cameras.main.shake(90, 0.006);
          } else {
            this.hurt(this.hero);
          }
        }

        update() {
          if (this.over) return;
          const { move, action } = this.readControls(this.hero);
          this.hero.setVelocityX(move * this.runSpeed);
          this.face(this.hero, move);

          const body = this.hero.body as PhaserType.Physics.Arcade.Body;
          if (action && body.blocked.down) {
            this.hero.setVelocityY(-this.jumpSpeed);
          }

          for (const obj of this.baddies.getChildren()) {
            const b = obj as PhaserType.Physics.Arcade.Sprite & { from?: number; to?: number };
            const bb = b.body as PhaserType.Physics.Arcade.Body;
            if ((b.x < (b.from ?? 0) && bb.velocity.x < 0) || (b.x > (b.to ?? WIDTH) && bb.velocity.x > 0)) {
              b.setVelocityX(-bb.velocity.x);
            }
            b.setFlipX(bb.velocity.x < 0);
          }
        }
      }

      const SceneClass =
        game === "shooter" ? ShooterScene : game === "flapper" ? FlapperScene : PlatformerScene;

      gameInstance = new Phaser.Game({
        type: Phaser.AUTO,
        parent: container,
        width: WIDTH,
        height: HEIGHT,
        backgroundColor: "#050714",
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        physics: { default: "arcade" },
        scene: SceneClass,
      });
      try {
        const { ArcadeRenderer } = await import("@/game/3d/ArcadeRenderer");
        if (destroyed || !gameInstance) return;
        view = new ArcadeRenderer(container, game);
        gameInstance.events.on(Phaser.Core.Events.POST_STEP, (time: number) => {
          if (!gameInstance || !view) return;
          const scene = gameInstance.scene.getScenes(true)[0];
          if (!scene) return;
          scene.sys.setVisible(false);
          if (gameInstance.canvas) gameInstance.canvas.style.opacity = "0";
          view.render(scene, time);
        });
      } catch (error) { console.warn("3D arcade rendering unavailable", error); }
    })();

    return () => {
      destroyed = true;
      view?.dispose(); view = null;
      touchInputRef.current = { move: 0, moveY: 0, action: false };
      if (gameInstance) {
        gameInstance.destroy(true);
        gameInstance = null;
      }
    };
  }, [game, roundKey, storageKey]);

  const hint =
    game === "shooter"
      ? "Arrow keys / WASD or touch/drag to steer · Auto-fires"
      : game === "flapper"
      ? "Space / Up / W or tap to flap through tighter, faster gaps"
      : "Arrows / A & D to move · Space / Up to jump · Stomp baddies";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-amber-500">
          <Trophy className="w-3.5 h-3.5" /> Best: {best}
        </span>
        <button
          type="button"
          onClick={() => setRoundKey((k) => k + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 border border-sky-500/40 text-sky-700 dark:text-sky-300 font-pixel text-[9px] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> RESTART
        </button>
      </div>

      <div
        ref={hostRef}
        className="relative w-full max-w-[560px] mx-auto aspect-[4/3] rounded-xl overflow-hidden border-2 border-slate-700 bg-[#050714] shadow-inner"
      />

      {/* Touch-friendly arcade controls for mobile/tablet */}
      <div className="flex items-center justify-center gap-2 sm:hidden">
        {game !== "flapper" && (
          <>
            <button
              type="button"
              onPointerDown={() => (touchInputRef.current.move = -1)}
              onPointerUp={() => (touchInputRef.current.move = 0)}
              onPointerLeave={() => (touchInputRef.current.move = 0)}
              className="px-5 py-2.5 rounded-lg bg-slate-800 text-white font-pixel text-xs active:bg-sky-600"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => (touchInputRef.current.move = 1)}
              onPointerUp={() => (touchInputRef.current.move = 0)}
              onPointerLeave={() => (touchInputRef.current.move = 0)}
              className="px-5 py-2.5 rounded-lg bg-slate-800 text-white font-pixel text-xs active:bg-sky-600"
            >
              ▶
            </button>
          </>
        )}
        {game !== "shooter" && (
          <button
            type="button"
            onPointerDown={() => (touchInputRef.current.action = true)}
            onPointerUp={() => (touchInputRef.current.action = false)}
            onPointerLeave={() => (touchInputRef.current.action = false)}
            className="px-6 py-2.5 rounded-lg bg-pink-600 text-white font-pixel text-xs active:bg-pink-500"
          >
            {game === "flapper" ? "FLAP" : "JUMP"}
          </button>
        )}
      </div>

      <p className="text-[11px] gta-muted text-center">{hint}</p>
    </div>
  );
}
