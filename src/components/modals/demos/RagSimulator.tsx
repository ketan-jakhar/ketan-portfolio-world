"use client";

import { useState } from "react";
import { BrainCircuit, Database, Search, Sparkles } from "lucide-react";
import { RAG_PRESETS, type RagPreset } from "@/data/portfolio";

export default function RagSimulator() {
  const [selected, setSelected] = useState<RagPreset | null>(null);
  const [stage, setStage] = useState<number>(0); // 0 idle, 1 intent, 2 vector, 3 done

  const runQuery = (preset: RagPreset) => {
    setSelected(preset);
    setStage(1);
    window.setTimeout(() => setStage(2), 360);
    window.setTimeout(() => setStage(3), 820);
  };

  return (
    <div className="rounded-lg border border-violet-500/35 bg-violet-500/5 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-violet-600 dark:text-violet-300" />
          <span className="font-pixel text-[10px] text-violet-700 dark:text-violet-300">
            RAG PIPELINE DEMO · DASHCLICKS
          </span>
        </div>
        <span className="text-[10px] font-mono-code opacity-75">95% acc · DashClicks</span>
      </div>

      <p className="text-[11px] opacity-80">
        Pick a query to trace intent → vectors → grounded answer:
      </p>

      <div className="grid sm:grid-cols-2 gap-1.5">
        {RAG_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => runQuery(p)}
            className={`text-left text-[11px] px-2.5 py-2 rounded border transition cursor-pointer ${
              selected?.id === p.id
                ? "border-violet-500 bg-violet-500/15 font-medium"
                : "border-stone-400/30 dark:border-slate-700 hover:border-violet-400/70"
            }`}
          >
            {p.question}
          </button>
        ))}
      </div>

      {selected && (
        <div className="space-y-2.5 pt-2 border-t border-violet-500/20">
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <div
              className={`rounded p-2 border flex items-center gap-1.5 transition ${
                stage >= 1
                  ? "border-amber-500/60 bg-amber-500/15"
                  : "border-stone-400/25 opacity-40"
              }`}
            >
              <Search className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <div className="min-w-0">
                <div className="font-pixel text-[8px]">INTENT</div>
                <div className="font-mono-code truncate text-[9px]">{selected.intent}</div>
              </div>
            </div>
            <div
              className={`rounded p-2 border flex items-center gap-1.5 transition ${
                stage >= 2
                  ? "border-sky-500/60 bg-sky-500/15"
                  : "border-stone-400/25 opacity-40"
              }`}
            >
              <Database className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <div className="min-w-0">
                <div className="font-pixel text-[8px]">VECTORS</div>
                <div className="font-mono-code truncate text-[9px]">
                  {stage >= 2 ? selected.vectorMatches[0] : "searching..."}
                </div>
              </div>
            </div>
            <div
              className={`rounded p-2 border flex items-center gap-1.5 transition ${
                stage >= 3
                  ? "border-emerald-500/60 bg-emerald-500/15"
                  : "border-stone-400/25 opacity-40"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <div className="min-w-0">
                <div className="font-pixel text-[8px]">ANSWER</div>
                <div className="font-mono-code text-[9px]">
                  {stage >= 3 ? "grounded" : "pending..."}
                </div>
              </div>
            </div>
          </div>

          {stage >= 3 && (
            <div className="rounded-md bg-emerald-500/10 border border-emerald-500/35 p-3 text-xs leading-relaxed">
              {selected.answer}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selected.vectorMatches.map((vm) => (
                  <span
                    key={vm}
                    className="text-[9px] font-mono-code px-1.5 py-0.5 rounded bg-stone-500/15 dark:bg-slate-800 border border-stone-500/25"
                  >
                    {vm}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
