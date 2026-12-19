"use client";

import { MAP_COLS, MAP_ROWS, ZONES } from "@/data/portfolio";
import { useGameStore } from "@/store/useGameStore";

export default function MiniRadar({ compact = false }: { compact?: boolean }) {
  const playerX = useGameStore((s) => s.playerTileX);
  const playerY = useGameStore((s) => s.playerTileY);
  const activeZoneId = useGameStore((s) => s.activeZoneId);
  const currentInteriorId = useGameStore((s) => s.currentInteriorId);
  const discoveredZones = useGameStore((s) => s.discoveredZones);
  const teleportTo = useGameStore((s) => s.teleportTo);

  const w = compact ? 156 : 196;
  const h = compact ? 116 : 144;

  const toPctX = (tx: number) => `${(tx / MAP_COLS) * 100}%`;
  const toPctY = (ty: number) => `${(ty / MAP_ROWS) * 100}%`;

  const blocks = [
    { x: 5, y: 4, w: 50, h: 11, color: "bg-slate-400/30 dark:bg-slate-500/20" }, // North block
    { x: 5, y: 17, w: 16, h: 14, color: "bg-slate-400/30 dark:bg-slate-500/20" }, // West block
    { x: 23, y: 17, w: 18, h: 14, color: "bg-amber-200/45 dark:bg-slate-400/20" }, // Central fountain plaza
    { x: 43, y: 17, w: 14, h: 14, color: "bg-slate-400/30 dark:bg-slate-500/20" }, // East block
    { x: 6, y: 33, w: 50, h: 10, color: "bg-slate-400/30 dark:bg-slate-500/20" }, // South block
  ];

  return (
    <div
      className={`gta-panel-sm pointer-events-auto overflow-hidden select-none shadow-2xl ${
        compact ? "p-1" : "p-1.5"
      }`}
      aria-label="Interactive radar map — click any dot to fast travel"
    >
      <div
        className="relative overflow-hidden rounded border border-amber-700/35 dark:border-sky-400/35 bg-[#76c680] dark:bg-[#162738]"
        style={{ width: w, height: h }}
      >
        {/* City Blocks & Plaza */}
        {blocks.map((b, i) => (
          <div
            key={i}
            style={{
              left: toPctX(b.x),
              top: toPctY(b.y),
              width: toPctX(b.w),
              height: toPctY(b.h),
            }}
            className={`absolute rounded-[2px] ${b.color}`}
          />
        ))}

        {/* Ring Avenues */}
        <div
          className="absolute bg-slate-700/80 dark:bg-slate-900/90"
          style={{ left: toPctX(3), top: toPctY(15), width: toPctX(54), height: toPctY(2) }}
        />
        <div
          className="absolute bg-slate-700/80 dark:bg-slate-900/90"
          style={{ left: toPctX(3), top: toPctY(31), width: toPctX(54), height: toPctY(2) }}
        />
        <div
          className="absolute bg-slate-700/80 dark:bg-slate-900/90"
          style={{ left: toPctX(21), top: toPctY(17), width: toPctX(2), height: toPctY(14) }}
        />
        <div
          className="absolute bg-slate-700/80 dark:bg-slate-900/90"
          style={{ left: toPctX(41), top: toPctY(17), width: toPctX(2), height: toPctY(14) }}
        />

        {/* Central Fountain Landmark */}
        <div
          style={{
            left: toPctX(32),
            top: toPctY(24),
          }}
          title="Central Fountain Plaza"
          className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-sky-400 border-2 border-white shadow-[0_0_8px_rgba(56,189,248,0.8)]"
        />

        {/* Metro Rail */}
        <div
          className="absolute border-l border-dotted border-emerald-200/80"
          style={{ left: toPctX(59.5), top: toPctY(2), height: toPctY(MAP_ROWS - 5) }}
        />

        {/* Clickable Building Markers */}
        {ZONES.map((z) => {
          const isCurrent = activeZoneId === z.id;
          const visited = discoveredZones.includes(z.id) || z.id === "hub";
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => teleportTo(z.id, false)}
              style={{
                left: toPctX(z.tileX),
                top: toPctY(z.tileY),
              }}
              title={`Warp to ${z.title} (key ${z.hotkey})`}
              className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-10 flex flex-col items-center"
            >
              <span
                className={`block rounded-full border border-white transition-transform group-hover:scale-125 ${
                  isCurrent
                    ? "w-2.5 h-2.5 bg-sky-400 shadow-[0_0_6px_#38bdf8]"
                    : visited
                    ? "w-2 h-2 bg-emerald-400"
                    : "w-2 h-2 bg-orange-500"
                }`}
              />
              {!compact && (
                <span className="mt-0.5 font-pixel text-[5px] leading-none px-0.5 rounded bg-slate-950/75 text-white whitespace-nowrap pointer-events-none">
                  {z.shortName}
                </span>
              )}
            </button>
          );
        })}

        {/* Live Player Beacon */}
        <div
          style={{
            left: toPctX(playerX),
            top: toPctY(playerY),
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
        >
          <span className="block w-2.5 h-2.5 rounded-full bg-white ring-2 ring-sky-500 shadow-[0_0_8px_#38bdf8]" />
        </div>
      </div>

      {/* Footer Strip */}
      <div className="mt-1 px-0.5 flex items-center justify-between text-[7.5px] font-pixel opacity-85">
        <span>{currentInteriorId ? `IN: ${currentInteriorId.toUpperCase()}` : "FOUNTAIN PLAZA"}</span>
        <span className="text-amber-700 dark:text-amber-300">TAP TO WARP</span>
      </div>
    </div>
  );
}
