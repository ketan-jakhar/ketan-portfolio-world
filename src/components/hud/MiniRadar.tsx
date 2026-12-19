"use client";

import { MAP_COLS, MAP_ROWS, ZONES } from "@/data/portfolio";
import { useGameStore } from "@/store/useGameStore";

interface MiniRadarProps {
  compact?: boolean;
}

export default function MiniRadar({ compact = false }: MiniRadarProps) {
  const playerTileX = useGameStore((s) => s.playerTileX);
  const playerTileY = useGameStore((s) => s.playerTileY);
  const playerFacing = useGameStore((s) => s.playerFacing);
  const activeZoneId = useGameStore((s) => s.activeZoneId);
  const currentInteriorId = useGameStore((s) => s.currentInteriorId);
  const discoveredZones = useGameStore((s) => s.discoveredZones);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const theme = useGameStore((s) => s.theme);

  const px = Math.max(4, Math.min(96, (playerTileX / MAP_COLS) * 100));
  const py = Math.max(4, Math.min(96, (playerTileY / MAP_ROWS) * 100));

  const rot =
    playerFacing === "up" ? 0 : playerFacing === "right" ? 90 : playerFacing === "down" ? 180 : -90;

  const isLight = theme === "light";

  return (
    <div
      className={`gta-panel-sm relative overflow-hidden select-none ${
        compact ? "w-44 h-32" : "w-[232px] h-[144px]"
      }`}
      aria-label="Interactive Ketan City radar map — click any dot to fast travel"
    >
      <svg viewBox="0 0 100 75" className="w-full h-full" preserveAspectRatio="none">
        <rect x="0" y="0" width="100" height="75" fill={isLight ? "#86efac" : "#0b1724"} />
        {/* Organic Waterfront Bays */}
        <rect x="0" y="67" width="100" height="8" fill={isLight ? "#38bdf8" : "#0c4a6e"} />
        <rect x="0" y="63" width="24" height="5" fill={isLight ? "#38bdf8" : "#0c4a6e"} />
        <rect x="66" y="63" width="34" height="5" fill={isLight ? "#38bdf8" : "#0c4a6e"} />
        {/* West & East Park Ponds */}
        <rect x="10" y="52" width="12" height="9" rx="2" fill={isLight ? "#38bdf8" : "#0c4a6e"} />
        <rect x="80" y="32" width="7" height="7" rx="2" fill={isLight ? "#38bdf8" : "#0c4a6e"} />
        {/* Unified Side-by-Side Urban Blocks */}
        <rect x="6" y="6" width="36" height="16" rx="1.5" fill={isLight ? "#cbd5e1" : "#1e293b"} />
        <rect x="49" y="6" width="39" height="16" rx="1.5" fill={isLight ? "#cbd5e1" : "#1e293b"} />
        <rect x="6" y="28" width="23" height="15" rx="1.5" fill={isLight ? "#cbd5e1" : "#1e293b"} />
        <rect x="35" y="28" width="37" height="15" rx="1.5" fill={isLight ? "#f1f5f9" : "#243247"} />
        <rect x="26" y="52" width="39" height="14" rx="1.5" fill={isLight ? "#fef3c7" : "#1e293b"} />
        {/* Staggered City Boulevards (Non-Grid!) */}
        <line x1="4" y1="25" x2="91" y2="25" stroke={isLight ? "#334155" : "#475569"} strokeWidth="2.8" />
        <line x1="4" y1="46" x2="91" y2="46" stroke={isLight ? "#334155" : "#475569"} strokeWidth="2.8" />
        <line x1="45" y1="4" x2="45" y2="25" stroke={isLight ? "#334155" : "#475569"} strokeWidth="2.8" />
        <line x1="32" y1="25" x2="32" y2="46" stroke={isLight ? "#334155" : "#475569"} strokeWidth="2.8" />
        <line x1="75" y1="25" x2="75" y2="46" stroke={isLight ? "#334155" : "#475569"} strokeWidth="2.8" />
        {/* Pedestrian promenade to Contact Waterfront */}
        <line x1="46" y1="46" x2="46" y2="54" stroke={isLight ? "#f8fafc" : "#64748b"} strokeWidth="2.2" />
        {/* Kafka Metro line */}
        <line x1="94" y1="3" x2="94" y2="68" stroke="#10b981" strokeWidth="1.4" strokeDasharray="2 2" />
      </svg>

      {ZONES.map((z) => {
        const zx = (z.tileX / MAP_COLS) * 100;
        const zy = (z.tileY / MAP_ROWS) * 100;
        const isActive = activeZoneId === z.id;
        const isVisited = discoveredZones.includes(z.id) || z.id === "hub";
        return (
          <button
            key={z.id}
            type="button"
            onClick={() => teleportTo(z.id)}
            title={`Fast travel to ${z.title} (Key ${z.hotkey})`}
            style={{ left: `${zx}%`, top: `${zy}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 group z-10 flex flex-col items-center cursor-pointer"
          >
            <span
              className={`block rounded-full border transition-transform group-hover:scale-150 ${
                isActive
                  ? "w-2.5 h-2.5 border-white bg-sky-500 shadow-[0_0_8px_#0ea5e9]"
                  : isVisited
                    ? "w-2 h-2 border-emerald-100 bg-emerald-500"
                    : "w-2 h-2 border-amber-100 bg-orange-500 animate-pulse"
              }`}
            />
            <span
              className={`${
                z.id === "hub"
                  ? "-mt-4 mb-2"
                  : z.id === "arcade" && compact
                    ? "-mt-4 mb-2"
                    : "mt-0.5"
              } text-[7.5px] sm:text-[8px] font-pixel leading-none whitespace-nowrap ${
                isLight
                  ? "text-stone-900 font-bold drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]"
                  : "text-slate-100 drop-shadow-[0_1px_2px_rgba(0,0,0,1)]"
              }`}
            >
              {z.shortName}
            </span>
          </button>
        );
      })}

      <div
        style={{
          left: `${px}%`,
          top: `${py}%`,
          transform: `translate(-50%, -50%) rotate(${rot}deg)`,
        }}
        className="absolute z-20 pointer-events-none"
      >
        <div
          className={`w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[9px] ${
            isLight
              ? "border-b-stone-950 drop-shadow-[0_0_3px_#f59e0b]"
              : "border-b-white drop-shadow-[0_0_4px_#38bdf8]"
          }`}
        />
      </div>

      <div
        className={`absolute bottom-1 left-2 right-2 flex items-center justify-between pointer-events-none text-[7.5px] font-pixel ${
          isLight ? "text-amber-950/85" : "text-slate-300/85"
        }`}
      >
        <span>{currentInteriorId ? `IN: ${currentInteriorId.toUpperCase()}` : "CITY RADAR"}</span>
        <span className={isLight ? "text-amber-800" : "text-amber-300"}>TAP TO WARP</span>
      </div>
    </div>
  );
}
