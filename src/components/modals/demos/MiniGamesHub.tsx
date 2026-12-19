"use client";

import { useEffect, useRef, useState } from "react";
import { Bug, Cpu, Gamepad2, Play, RotateCcw, Trophy, Zap } from "lucide-react";

type GameTab = "bugs" | "kafka" | "match";

const MATCH_PAIRS: { id: string; a: string; b: string; color: string }[] = [
  { id: "rag", a: "RAG · DashClicks", b: "95% Acc", color: "#a78bfa" },
  { id: "kafka", a: "Kafka · UnTrade", b: "600x", color: "#34d399" },
  { id: "cqrs", a: "CQRS · UnTrade", b: "5s→200ms", color: "#38bdf8" },
  { id: "sephora", a: "Jira Bot", b: "Sephora", color: "#f472b6" },
  { id: "untrade", a: "UnTrade (Zelta)", b: "$4M+", color: "#fbbf24" },
  { id: "engagex", a: "EngagexAI", b: "+80% · RPlan", color: "#fb923c" },
];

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

/** 1. Bug Squasher — Tap/click runaway P1 Jira bugs before the 20s sprint ends! */
function BugSquasherGame() {
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [isGolden, setIsGolden] = useState(false);

  useEffect(() => {
    setBest(getHighScore("ketan-best-bugs"));
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false);
          setActiveCell(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    const spawner = window.setInterval(() => {
      setActiveCell(Math.floor(Math.random() * 9));
      setIsGolden(Math.random() < 0.2);
    }, 680);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(spawner);
    };
  }, [running]);

  useEffect(() => {
    if (!running && timeLeft === 0 && score > best) {
      setBest(score);
      setHighScore("ketan-best-bugs", score);
    }
  }, [best, running, score, timeLeft]);

  const start = () => {
    setScore(0);
    setTimeLeft(20);
    setActiveCell(Math.floor(Math.random() * 9));
    setIsGolden(false);
    setRunning(true);
  };

  const hit = (idx: number) => {
    if (!running || idx !== activeCell) return;
    setScore((s) => s + (isGolden ? 3 : 1));
    setActiveCell(Math.floor(Math.random() * 9));
    setIsGolden(Math.random() < 0.22);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 font-mono-code">
          <span>Score: <strong className="text-emerald-600 dark:text-emerald-400">{score}</strong></span>
          <span>Time: <strong className="text-amber-600 dark:text-amber-300">{timeLeft}s</strong></span>
          <span className="inline-flex items-center gap-1 opacity-80">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> Best: {best}
          </span>
        </div>
        <button
          type="button"
          onClick={start}
          className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-pixel text-[10px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {running ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? "RESTART" : timeLeft === 0 ? "PLAY AGAIN" : "START"}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
        {Array.from({ length: 9 }).map((_, idx) => {
          const active = running && activeCell === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => hit(idx)}
              aria-label={active ? "Zap Jira bug" : "Empty slot"}
              className={`h-20 rounded-xl border-2 flex flex-col items-center justify-center transition-transform cursor-pointer select-none ${
                active
                  ? isGolden
                    ? "bg-amber-400/25 border-amber-400 scale-105 shadow-[0_0_16px_rgba(251,191,36,0.45)]"
                    : "bg-pink-500/20 border-pink-500 scale-105 shadow-[0_0_16px_rgba(244,114,182,0.45)]"
                  : "bg-stone-500/10 dark:bg-slate-900/70 border-stone-400/25 dark:border-slate-700"
              }`}
            >
              {active && (
                <>
                  {isGolden ? (
                    <Zap className="w-7 h-7 text-amber-400" />
                  ) : (
                    <Bug className="w-7 h-7 text-pink-500" />
                  )}
                  <span className="font-pixel text-[9px] mt-1">
                    {isGolden ? "AI +3" : "BUG +1"}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs gta-muted">
        Inspired by Ketan&apos;s automated TypeScript/Node.js Jira bug-triage agent at Sephora.
      </p>
    </div>
  );
}

/** 2. Kafka Packet Catch — Move collector (touch/mouse/arrows) to catch green packets & dodge 5s red timeouts! */
function KafkaCatchGame() {
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(0);
  const [basketX, setBasketX] = useState(50);
  const [items, setItems] = useState<{ id: number; x: number; y: number; bad: boolean; speed: number }[]>([]);
  const areaRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const basketRef = useRef(50);

  useEffect(() => {
    setBest(getHighScore("ketan-best-kafka"));
  }, []);

  useEffect(() => {
    basketRef.current = basketX;
  }, [basketX]);

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        if (e.key === "ArrowLeft") e.preventDefault();
        setBasketX((x) => Math.max(8, x - 9));
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        if (e.key === "ArrowRight") e.preventDefault();
        setBasketX((x) => Math.min(92, x + 9));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const spawner = window.setInterval(() => {
      setItems((prev) => [
        ...prev,
        {
          id: nextId.current++,
          x: 8 + Math.random() * 84,
          y: 0,
          bad: Math.random() < 0.28,
          speed: 2.2 + Math.random() * 1.4,
        },
      ]);
    }, 620);

    const loop = window.setInterval(() => {
      setItems((prev) => {
        const next: typeof prev = [];
        for (const it of prev) {
          const ny = it.y + it.speed;
          const caught = ny >= 80 && ny <= 94 && Math.abs(it.x - basketRef.current) < 12;
          if (caught) {
            if (it.bad) {
              setLives((l) => {
                if (l <= 1) setRunning(false);
                return Math.max(0, l - 1);
              });
            } else {
              setScore((s) => s + 10);
            }
            continue;
          }
          if (ny < 100) next.push({ ...it, y: ny });
        }
        return next;
      });
    }, 45);

    return () => {
      window.clearInterval(spawner);
      window.clearInterval(loop);
    };
  }, [running]);

  useEffect(() => {
    if (!running && lives === 0 && score > best) {
      setBest(score);
      setHighScore("ketan-best-kafka", score);
    }
  }, [best, lives, running, score]);

  const start = () => {
    setScore(0);
    setLives(3);
    setItems([]);
    setBasketX(50);
    setRunning(true);
  };

  const moveByPointer = (clientX: number) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(8, Math.min(92, pct)));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 font-mono-code">
          <span>Events: <strong className="text-emerald-600 dark:text-emerald-400">{score}</strong></span>
          <span>Lives: <strong className="text-rose-500">{"♥".repeat(lives)}{"♡".repeat(3 - lives)}</strong></span>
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
          {running ? "RESTART" : lives === 0 ? "PLAY AGAIN" : "START"}
        </button>
      </div>

      <div
        ref={areaRef}
        onPointerMove={(e) => {
          if (running && (e.buttons > 0 || e.pointerType === "touch")) moveByPointer(e.clientX);
        }}
        onPointerDown={(e) => running && moveByPointer(e.clientX)}
        className="relative h-56 rounded-xl border border-emerald-500/40 bg-slate-950 overflow-hidden touch-none select-none cursor-ew-resize"
      >
        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 text-white text-center px-4 z-10">
            <p className="font-pixel text-sm text-emerald-400">
              {lives === 0 ? `STREAM OVER · ${score} PTS` : "UNTRADE · KAFKA 600x STREAM"}
            </p>
            <p className="text-xs text-slate-300 mt-1">
              Catch green <strong>200ms</strong> packets · Dodge red <strong>5s</strong> timeouts!
            </p>
          </div>
        )}

        {items.map((it) => (
          <div
            key={it.id}
            style={{ left: `${it.x}%`, top: `${it.y}%` }}
            className={`absolute -translate-x-1/2 px-1.5 py-0.5 rounded font-mono-code text-[9px] font-bold shadow ${
              it.bad
                ? "bg-rose-500 text-white"
                : "bg-emerald-400 text-slate-950"
            }`}
          >
            {it.bad ? "5s" : "200ms"}
          </div>
        ))}

        {/* Player Consumer Collector */}
        <div
          style={{ left: `${basketX}%` }}
          className="absolute bottom-3 -translate-x-1/2 w-20 h-6 rounded-md bg-sky-500 border-2 border-white flex items-center justify-center font-pixel text-[8px] text-slate-950 shadow-[0_0_12px_#38bdf8]"
        >
          CONSUMER
        </div>
      </div>

      <p className="text-center text-xs gta-muted">
        Inspired by Ketan&apos;s UnTrade (ZeltaLabs) Kafka &amp; CQRS systems. Drag / tap or use Left/Right arrows.
      </p>
    </div>
  );
}

/** 3. AI Stack Match — Memory card game pairing Ketan's real technologies & production metrics! */
function StackMatchGame() {
  interface Card {
    uid: string;
    pairId: string;
    text: string;
    color: string;
  }

  const buildDeck = (): Card[] => {
    const deck: Card[] = [];
    MATCH_PAIRS.forEach((p) => {
      deck.push({ uid: `${p.id}-a`, pairId: p.id, text: p.a, color: p.color });
      deck.push({ uid: `${p.id}-b`, pairId: p.id, text: p.b, color: p.color });
    });
    return deck.sort(() => Math.random() - 0.5);
  };

  const [cards, setCards] = useState<Card[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);

  const flip = (card: Card) => {
    if (flipped.length === 2 || flipped.includes(card.uid) || matched.includes(card.pairId)) return;
    const next = [...flipped, card.uid];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.uid === next[0])!;
      if (first.pairId === card.pairId) {
        setMatched((ms) => [...ms, card.pairId]);
        setFlipped([]);
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const reset = () => {
    setCards(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const won = matched.length === MATCH_PAIRS.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-mono-code">
          Pairs: <strong className="text-sky-600 dark:text-sky-400">{matched.length}/{MATCH_PAIRS.length}</strong>{" "}
          · Moves: <strong>{moves}</strong>
        </div>
        <button
          type="button"
          onClick={reset}
          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-pixel text-[10px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          SHUFFLE
        </button>
      </div>

      {won && (
        <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 p-2.5 text-center text-xs font-pixel text-emerald-700 dark:text-emerald-300">
          🎉 ALL MATCHED IN {moves} MOVES! YOU KNOW KETAN&apos;S STACK!
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {cards.map((c) => {
          const isOpen = flipped.includes(c.uid) || matched.includes(c.pairId);
          return (
            <button
              key={c.uid}
              type="button"
              onClick={() => flip(c)}
              style={isOpen ? { borderColor: c.color } : undefined}
              className={`h-16 rounded-lg border-2 font-pixel text-[10px] px-1 flex items-center justify-center text-center transition-all cursor-pointer ${
                isOpen
                  ? "bg-white dark:bg-slate-900 shadow-sm"
                  : "bg-slate-800 dark:bg-slate-800 border-slate-600 text-slate-400 hover:border-sky-400"
              }`}
            >
              {isOpen ? (
                <span style={{ color: c.color }}>{c.text}</span>
              ) : (
                <Cpu className="w-5 h-5 opacity-60" />
              )}
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs gta-muted">
        Pair each system or product with its real production impact from Ketan&apos;s CV.
      </p>
    </div>
  );
}

export default function MiniGamesHub({ initialTab = "bugs" }: { initialTab?: GameTab }) {
  const [tab, setTab] = useState<GameTab>(initialTab);

  const tabs: { id: GameTab; label: string; color: string }[] = [
    { id: "bugs", label: "Bug Squasher", color: "#f472b6" },
    { id: "kafka", label: "Kafka Catch", color: "#34d399" },
    { id: "match", label: "AI Stack Match", color: "#38bdf8" },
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

      {tab === "bugs" && <BugSquasherGame />}
      {tab === "kafka" && <KafkaCatchGame />}
      {tab === "match" && <StackMatchGame />}
    </div>
  );
}
