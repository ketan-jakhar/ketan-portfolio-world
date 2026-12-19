"use client";

import dynamic from "next/dynamic";
const SnakeBoard3D = dynamic(() => import("./SnakeBoard3D"), { ssr: false });

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Anchor,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Moon,
  Play,
  RotateCcw,
  Star,
  Sun,
  Trophy,
  Zap,
} from "lucide-react";

import PhaserArcadeGames from "@/components/modals/demos/PhaserArcadeGames";

export type GameTab = "snake" | "match" | "shooter" | "flapper" | "platformer";

function getHighScore(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    return Number(localStorage.getItem(key) || "0") || 0;
  } catch {
    return 0;
  }
}

function setHighScore(key: string, val: number) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, String(val));
  } catch {
    // ignore storage errors
  }
}

/** 1. Classic Snake — Keyboard (Arrows/WASD) + Mobile Touch D-Pad */
const SNAKE_COLS = 16;
const SNAKE_ROWS = 14;
type Dir = { x: number; y: number };
type Cell = { x: number; y: number };

function randomFood(snake: Cell[]): Cell {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  for (let i = 0; i < 100; i++) {
    const x = Math.floor(Math.random() * SNAKE_COLS);
    const y = Math.floor(Math.random() * SNAKE_ROWS);
    if (!occupied.has(`${x},${y}`)) return { x, y };
  }
  return { x: 0, y: 0 };
}

function SnakeGame() {
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [snake, setSnake] = useState<Cell[]>([
    { x: 7, y: 7 },
    { x: 6, y: 7 },
    { x: 5, y: 7 },
  ]);
  const [food, setFood] = useState<Cell>({ x: 11, y: 7 });
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  const dirRef = useRef<Dir>({ x: 1, y: 0 });
  const nextDirRef = useRef<Dir>({ x: 1, y: 0 });
  const foodRef = useRef<Cell>({ x: 11, y: 7 });

  useEffect(() => {
    setBest(getHighScore("arcade-best-snake"));
  }, []);

  const changeDir = useCallback((d: Dir) => {
    const cur = dirRef.current;
    if (d.x === -cur.x && d.y === -cur.y) return;
    nextDirRef.current = d;
  }, []);

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
      }
      if (k === "arrowup" || k === "w") changeDir({ x: 0, y: -1 });
      else if (k === "arrowdown" || k === "s") changeDir({ x: 0, y: 1 });
      else if (k === "arrowleft" || k === "a") changeDir({ x: -1, y: 0 });
      else if (k === "arrowright" || k === "d") changeDir({ x: 1, y: 0 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, changeDir]);

  useEffect(() => {
    if (!running) return;
    const speedMs = Math.max(85, 165 - Math.floor(score / 3) * 10);
    const id = window.setInterval(() => {
      dirRef.current = nextDirRef.current;
      const d = dirRef.current;
      setSnake((prev) => {
        const head = { x: prev[0].x + d.x, y: prev[0].y + d.y };
        const hitWall =
          head.x < 0 || head.y < 0 || head.x >= SNAKE_COLS || head.y >= SNAKE_ROWS;
        const hitSelf = prev.some((s) => s.x === head.x && s.y === head.y);
        if (hitWall || hitSelf) {
          setRunning(false);
          setGameOver(true);
          return prev;
        }
        const ate = head.x === foodRef.current.x && head.y === foodRef.current.y;
        const next = [head, ...(ate ? prev : prev.slice(0, -1))];
        if (ate) {
          const nf = randomFood(next);
          foodRef.current = nf;
          setFood(nf);
          setScore((sc) => {
            const ns = sc + 1;
            setBest((b) => {
              if (ns > b) {
                setHighScore("arcade-best-snake", ns);
                return ns;
              }
              return b;
            });
            return ns;
          });
        }
        return next;
      });
    }, speedMs);
    return () => window.clearInterval(id);
  }, [running, score]);

  const start = () => {
    const init: Cell[] = [
      { x: 7, y: 7 },
      { x: 6, y: 7 },
      { x: 5, y: 7 },
    ];
    const nf = randomFood(init);
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = nf;
    setSnake(init);
    setFood(nf);
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 font-mono-code">
          <span>
            Score: <strong className="text-emerald-600 dark:text-emerald-400">{score}</strong>
          </span>
          <span className="inline-flex items-center gap-1 opacity-80">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> Best: {best}
          </span>
        </div>
        <button
          type="button"
          onClick={start}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-[10px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {running ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? "RESTART" : gameOver ? "PLAY AGAIN" : "START"}
        </button>
      </div>

      <div
        className="relative mx-auto w-full max-w-[360px] rounded-xl border-2 border-emerald-500/40 bg-slate-950 overflow-hidden select-none shadow-inner"
        style={{ aspectRatio: `${SNAKE_COLS} / ${SNAKE_ROWS}` }}
      >
        <div
          className="absolute inset-0 grid"
          style={{
            gridTemplateColumns: `repeat(${SNAKE_COLS}, 1fr)`,
            gridTemplateRows: `repeat(${SNAKE_ROWS}, 1fr)`,
          }}
        >
          {Array.from({ length: SNAKE_COLS * SNAKE_ROWS }).map((_, idx) => {
            const x = idx % SNAKE_COLS;
            const y = Math.floor(idx / SNAKE_COLS);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = !isHead && snake.some((s) => s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;
            return (
              <div
                key={idx}
                className="border-[0.5px] border-slate-900/50 flex items-center justify-center"
              >
                {(isHead || isBody) && (
                  <div
                    className={`w-[86%] h-[86%] rounded-sm ${
                      isHead ? "bg-lime-300 shadow-[0_0_8px_#a3e635]" : "bg-emerald-500"
                    }`}
                  />
                )}
                {isFood && (
                  <div className="w-[70%] h-[70%] rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
                )}
              </div>
            );
          })}
        </div>
        <SnakeBoard3D snake={snake} food={food} cols={SNAKE_COLS} rows={SNAKE_ROWS} />

        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 text-white text-center px-4">
            <p className="font-pixel text-sm text-emerald-400">
              {gameOver ? `GAME OVER · ${score}` : "CLASSIC SNAKE"}
            </p>
            <p className="text-xs text-slate-300 mt-1">
              <span className="hidden sm:inline">Use Arrow keys or WASD to steer.</span>
              <span className="sm:hidden">Use the directional pad below.</span>
            </p>
          </div>
        )}
      </div>

      {/* Touch-friendly directional pad */}
      <div className="flex flex-col items-center gap-1 pt-0.5 sm:hidden">
        <button
          type="button"
          onClick={() => changeDir({ x: 0, y: -1 })}
          aria-label="Move up"
          className="w-10 h-10 rounded-lg bg-slate-800 text-white flex items-center justify-center active:bg-emerald-600"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => changeDir({ x: -1, y: 0 })}
            aria-label="Move left"
            className="w-10 h-10 rounded-lg bg-slate-800 text-white flex items-center justify-center active:bg-emerald-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => changeDir({ x: 0, y: 1 })}
            aria-label="Move down"
            className="w-10 h-10 rounded-lg bg-slate-800 text-white flex items-center justify-center active:bg-emerald-600"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => changeDir({ x: 1, y: 0 })}
            aria-label="Move right"
            className="w-10 h-10 rounded-lg bg-slate-800 text-white flex items-center justify-center active:bg-emerald-600"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** 2. Classic Brick Breaker — Smooth HTML5 Canvas with touch/mouse/arrow paddle */
const BRICK_ROWS = 4;
const BRICK_COLS = 7;
const BRICK_COLORS = ["#f43f5e", "#f59e0b", "#38bdf8", "#34d399"];

function BrickBreakerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState<"idle" | "won" | "lost">("idle");

  const stateRef = useRef({
    paddleX: 140,
    paddleW: 72,
    ballX: 180,
    ballY: 195,
    vx: 2.6,
    vy: -2.9,
    bricks: [] as { x: number; y: number; w: number; h: number; color: string; alive: boolean }[],
    score: 0,
    lives: 3,
    leftHeld: false,
    rightHeld: false,
  });

  useEffect(() => {
    setBest(getHighScore("arcade-best-bricks"));
  }, []);

  const buildBricks = () => {
    const arr: { x: number; y: number; w: number; h: number; color: string; alive: boolean }[] = [];
    const padX = 12;
    const gap = 6;
    const bw = (360 - padX * 2 - gap * (BRICK_COLS - 1)) / BRICK_COLS;
    for (let r = 0; r < BRICK_ROWS; r++) {
      for (let c = 0; c < BRICK_COLS; c++) {
        arr.push({
          x: padX + c * (bw + gap),
          y: 26 + r * 20,
          w: bw,
          h: 14,
          color: BRICK_COLORS[r % BRICK_COLORS.length],
          alive: true,
        });
      }
    }
    return arr;
  };

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const st = stateRef.current;

    ctx.fillStyle = "#090d1f";
    ctx.fillRect(0, 0, 360, 240);

    // Bricks
    for (const b of st.bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(b.x, b.y, b.w, 3);
    }

    // Paddle
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(st.paddleX, 220, st.paddleW, 9);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(st.paddleX + 6, 222, st.paddleW - 12, 4);

    // Ball
    ctx.beginPath();
    ctx.arc(st.ballX, st.ballY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
  }, []);

  useEffect(() => {
    stateRef.current.bricks = buildBricks();
    drawFrame();
  }, [drawFrame]);

  useEffect(() => {
    if (!running) return;
    const onDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        e.preventDefault();
        stateRef.current.leftHeld = true;
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        e.preventDefault();
        stateRef.current.rightHeld = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        stateRef.current.leftHeld = false;
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        stateRef.current.rightHeld = false;
      }
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);

    let raf = 0;
    const tick = () => {
      const st = stateRef.current;
      if (st.leftHeld) st.paddleX = Math.max(4, st.paddleX - 5.2);
      if (st.rightHeld) st.paddleX = Math.min(356 - st.paddleW, st.paddleX + 5.2);

      st.ballX += st.vx;
      st.ballY += st.vy;

      if (st.ballX < 6 || st.ballX > 354) st.vx *= -1;
      if (st.ballY < 6) st.vy *= -1;

      // Paddle bounce
      if (
        st.vy > 0 &&
        st.ballY >= 214 &&
        st.ballY <= 228 &&
        st.ballX >= st.paddleX - 4 &&
        st.ballX <= st.paddleX + st.paddleW + 4
      ) {
        const hitOffset = (st.ballX - (st.paddleX + st.paddleW / 2)) / (st.paddleW / 2);
        st.vx = hitOffset * 3.8;
        st.vy = -Math.abs(st.vy);
      }

      // Brick collisions
      let remaining = 0;
      for (const b of st.bricks) {
        if (!b.alive) continue;
        remaining++;
        if (
          st.ballX + 5 > b.x &&
          st.ballX - 5 < b.x + b.w &&
          st.ballY + 5 > b.y &&
          st.ballY - 5 < b.y + b.h
        ) {
          b.alive = false;
          remaining--;
          st.vy *= -1;
          st.score += 10;
          setScore(st.score);
          setBest((prev) => {
            if (st.score > prev) {
              setHighScore("arcade-best-bricks", st.score);
              return st.score;
            }
            return prev;
          });
          break;
        }
      }

      if (remaining === 0) {
        drawFrame();
        setStatus("won");
        setRunning(false);
        return;
      }

      if (st.ballY > 246) {
        st.lives -= 1;
        setLives(st.lives);
        if (st.lives <= 0) {
          drawFrame();
          setStatus("lost");
          setRunning(false);
          return;
        }
        st.ballX = 180;
        st.ballY = 195;
        st.vx = (Math.random() < 0.5 ? -1 : 1) * 2.6;
        st.vy = -2.9;
      }

      drawFrame();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [running, drawFrame]);

  const start = () => {
    stateRef.current = {
      paddleX: 144,
      paddleW: 72,
      ballX: 180,
      ballY: 195,
      vx: (Math.random() < 0.5 ? -1 : 1) * 2.6,
      vy: -2.9,
      bricks: buildBricks(),
      score: 0,
      lives: 3,
      leftHeld: false,
      rightHeld: false,
    };
    setScore(0);
    setLives(3);
    setStatus("idle");
    drawFrame();
    setRunning(true);
  };

  const movePointer = (clientX: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((clientX - rect.left) / rect.width) * 360;
    stateRef.current.paddleX = Math.max(
      4,
      Math.min(356 - stateRef.current.paddleW, x - stateRef.current.paddleW / 2)
    );
    if (!running) drawFrame();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 font-mono-code">
          <span>
            Score: <strong className="text-sky-600 dark:text-sky-400">{score}</strong>
          </span>
          <span>
            Lives:{" "}
            <strong className="text-rose-500">
              {"♥".repeat(lives)}
              {"♡".repeat(Math.max(0, 3 - lives))}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1 opacity-80">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> Best: {best}
          </span>
        </div>
        <button
          type="button"
          onClick={start}
          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-pixel text-[10px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {running ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? "RESTART" : status !== "idle" ? "PLAY AGAIN" : "START"}
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-[380px] rounded-xl border-2 border-sky-500/40 overflow-hidden bg-slate-950 touch-none select-none">
        <canvas
          ref={canvasRef}
          width={360}
          height={240}
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === "mouse" || e.pointerType === "touch") {
              movePointer(e.clientX);
            }
          }}
          onPointerDown={(e) => movePointer(e.clientX)}
          className="w-full h-auto block cursor-ew-resize"
        />
        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 text-white text-center px-4">
            <p className="font-pixel text-sm text-sky-400">
              {status === "won"
                ? `YOU WIN! · ${score}`
                : status === "lost"
                ? `GAME OVER · ${score}`
                : "BRICK BREAKER"}
            </p>
            <p className="text-xs text-slate-300 mt-1">
              Move paddle with mouse, touch, or Left/Right arrow keys.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** 3. Classic Memory Card Match — Universal icons, zero project branding */
const MEMORY_ICONS = [
  { id: "sun", label: "Sun", color: "#f59e0b", Icon: Sun },
  { id: "moon", label: "Moon", color: "#818cf8", Icon: Moon },
  { id: "star", label: "Star", color: "#eab308", Icon: Star },
  { id: "heart", label: "Heart", color: "#f43f5e", Icon: Heart },
  { id: "zap", label: "Bolt", color: "#38bdf8", Icon: Zap },
  { id: "crown", label: "Crown", color: "#fbbf24", Icon: Crown },
  { id: "flame", label: "Flame", color: "#fb923c", Icon: Flame },
  { id: "anchor", label: "Anchor", color: "#2dd4bf", Icon: Anchor },
];

function MemoryMatchGame() {
  interface Card {
    uid: string;
    pairId: string;
    color: string;
    label: string;
    Icon: typeof Sun;
  }

  const buildDeck = (): Card[] => {
    const deck: Card[] = [];
    MEMORY_ICONS.forEach((it) => {
      deck.push({ uid: `${it.id}-1`, pairId: it.id, color: it.color, label: it.label, Icon: it.Icon });
      deck.push({ uid: `${it.id}-2`, pairId: it.id, color: it.color, label: it.label, Icon: it.Icon });
    });
    return deck.sort(() => Math.random() - 0.5);
  };

  const [cards, setCards] = useState<Card[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState(0);

  useEffect(() => {
    setBestMoves(getHighScore("arcade-best-match"));
  }, []);

  const flip = (card: Card) => {
    if (flipped.length === 2 || flipped.includes(card.uid) || matched.includes(card.pairId)) {
      return;
    }
    const next = [...flipped, card.uid];
    setFlipped(next);
    if (next.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const first = cards.find((c) => c.uid === next[0])!;
      if (first.pairId === card.pairId) {
        const nextMatched = [...matched, card.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === MEMORY_ICONS.length) {
          if (bestMoves === 0 || nextMoves < bestMoves) {
            setBestMoves(nextMoves);
            setHighScore("arcade-best-match", nextMoves);
          }
        }
      } else {
        window.setTimeout(() => setFlipped([]), 620);
      }
    }
  };

  const reset = () => {
    setCards(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const won = matched.length === MEMORY_ICONS.length;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 font-mono-code">
          <span>
            Pairs:{" "}
            <strong className="text-pink-600 dark:text-pink-400">
              {matched.length}/{MEMORY_ICONS.length}
            </strong>
          </span>
          <span>
            Moves: <strong>{moves}</strong>
          </span>
          {bestMoves > 0 && (
            <span className="inline-flex items-center gap-1 opacity-80">
              <Trophy className="w-3.5 h-3.5 text-amber-500" /> Best: {bestMoves}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={reset}
          className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-pixel text-[10px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          SHUFFLE
        </button>
      </div>

      {won && (
        <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 p-2.5 text-center text-xs font-pixel text-emerald-700 dark:text-emerald-300">
          All pairs matched in {moves} moves!
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 max-w-[360px] mx-auto">
        {cards.map((c) => {
          const isOpen = flipped.includes(c.uid) || matched.includes(c.pairId);
          const Icon = c.Icon;
          return (
            <button
              key={c.uid}
              type="button"
              onClick={() => flip(c)}
              aria-label={isOpen ? c.label : "Hidden card"}
              style={isOpen ? { borderColor: c.color } : undefined}
              className={`h-16 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer [box-shadow:0_4px_0_#334155,0_7px_10px_#0003] active:translate-y-1 ${
                isOpen
                  ? "bg-gradient-to-br from-white to-slate-200 dark:from-slate-700 dark:to-slate-900 scale-[1.02]"
                  : "bg-gradient-to-br from-slate-600 to-slate-900 border-slate-600 text-slate-300 hover:border-amber-400"
              }`}
            >
              {isOpen ? (
                <Icon className="w-7 h-7" style={{ color: c.color }} />
              ) : (
                <span className="font-pixel text-sm opacity-45">?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function MiniGamesHub({ initialTab = "snake" }: { initialTab?: GameTab }) {
  const [tab, setTab] = useState<GameTab>(initialTab);

  const tabs: { id: GameTab; label: string; color: string }[] = [
    { id: "snake", label: "Snake", color: "#34d399" },
    { id: "match", label: "Memory Match", color: "#f472b6" },
    { id: "shooter", label: "Space Shooter", color: "#5df0ff" },
    { id: "flapper", label: "Flapper", color: "#c084fc" },
    { id: "platformer", label: "Platformer", color: "#fb923c" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--hud-divider)] pb-3">
        <Gamepad2 className="w-4 h-4 text-amber-500" />
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            style={tab === t.id ? { backgroundColor: t.color, color: "#0f172a" } : undefined}
            className={`px-3 py-1.5 rounded-full text-xs font-pixel transition cursor-pointer ${
              tab === t.id
                ? "shadow font-bold"
                : "border border-stone-400/35 dark:border-slate-700 hover:border-amber-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "snake" && <SnakeGame />}
      {tab === "match" && <MemoryMatchGame />}
      {tab === "shooter" && <PhaserArcadeGames game="shooter" />}
      {tab === "flapper" && <PhaserArcadeGames game="flapper" />}
      {tab === "platformer" && <PhaserArcadeGames game="platformer" />}
    </div>
  );
}
