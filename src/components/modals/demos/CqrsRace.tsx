"use client";

import { useEffect, useState } from "react";
import { Play, RotateCcw, Zap } from "lucide-react";

export default function CqrsRace() {
  const [running, setRunning] = useState(false);
  const [legacyPct, setLegacyPct] = useState(0);
  const [cqrsPct, setCqrsPct] = useState(0);

  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const nextCqrs = Math.min(100, (elapsed / 200) * 100);
      const nextLegacy = Math.min(100, (elapsed / 5000) * 100);
      setCqrsPct(nextCqrs);
      setLegacyPct(nextLegacy);
      if (elapsed < 5000) {
        raf = requestAnimationFrame(tick);
      } else {
        setRunning(false);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const startRace = () => {
    setLegacyPct(0);
    setCqrsPct(0);
    setRunning(true);
  };

  return (
    <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/5 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
          <span className="font-pixel text-[10px] text-emerald-700 dark:text-emerald-300">
            CQRS + ELASTICSEARCH · UNTRADE (ZELTALABS)
          </span>
        </div>
        <button
          type="button"
          onClick={startRace}
          disabled={running}
          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-pixel text-[9px] flex items-center gap-1 cursor-pointer"
        >
          {legacyPct === 100 ? <RotateCcw className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          {running ? "RACING..." : legacyPct === 100 ? "RACE AGAIN" : "START RACE"}
        </button>
      </div>

      <p className="text-[11px] opacity-80">
        Built for <strong>UnTrade</strong> at <strong>ZeltaLabs</strong> — cut read latency from 5s down to 200ms.
      </p>

      <div className="space-y-2.5 text-[11px]">
        <div>
          <div className="flex justify-between mb-1 font-mono-code text-[10px]">
            <span>CQRS + Elasticsearch</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {cqrsPct >= 100 ? "DONE · 200ms (25× faster!)" : `${Math.round(cqrsPct)}%`}
            </span>
          </div>
          <div className="h-3 rounded bg-stone-500/20 dark:bg-slate-900 overflow-hidden border border-emerald-500/30">
            <div
              style={{ width: `${cqrsPct}%` }}
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-300"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1 font-mono-code text-[10px]">
            <span>Legacy DB Query</span>
            <span className="text-rose-600 dark:text-rose-400 font-semibold">
              {legacyPct >= 100 ? "DONE · 5,000ms" : `${Math.round(legacyPct)}%`}
            </span>
          </div>
          <div className="h-3 rounded bg-stone-500/20 dark:bg-slate-900 overflow-hidden border border-rose-500/30">
            <div
              style={{ width: `${legacyPct}%` }}
              className="h-full bg-gradient-to-r from-rose-500 to-orange-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
