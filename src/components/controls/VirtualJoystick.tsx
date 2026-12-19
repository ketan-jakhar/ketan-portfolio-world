"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { eventBus } from "@/game/events";

const BASE_RADIUS = 50;
const KNOB_MAX = 34;

export default function VirtualJoystick() {
  const baseRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [engaged, setEngaged] = useState(false);

  const emitVector = useCallback((x: number, y: number) => {
    eventBus.emit("world:setJoystick", { x, y });
  }, []);

  const updateFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const base = baseRef.current;
      if (!base) return;
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > KNOB_MAX) {
        dx = (dx / dist) * KNOB_MAX;
        dy = (dy / dist) * KNOB_MAX;
      }
      setOffset({ x: dx, y: dy });
      emitVector(dx / KNOB_MAX, dy / KNOB_MAX);
    },
    [emitVector]
  );

  const release = useCallback(() => {
    activePointerId.current = null;
    setEngaged(false);
    setOffset({ x: 0, y: 0 });
    emitVector(0, 0);
  }, [emitVector]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (activePointerId.current === null || e.pointerId !== activePointerId.current) return;
      e.preventDefault();
      updateFromClient(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (activePointerId.current === null || e.pointerId !== activePointerId.current) return;
      release();
    };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [release, updateFromClient]);

  return (
    <div
      className="no-print mobile-hud-only flex-col fixed bottom-3 left-3 sm:bottom-4 sm:left-4 z-30 safe-bottom safe-left pointer-events-auto scale-90 sm:scale-100 origin-bottom-left"
      aria-label="Virtual movement joystick"
    >
      <div
        ref={baseRef}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          activePointerId.current = e.pointerId;
          setEngaged(true);
          updateFromClient(e.clientX, e.clientY);
        }}
        style={{ width: BASE_RADIUS * 2, height: BASE_RADIUS * 2 }}
        className={`relative rounded-full border-2 touch-none flex items-center justify-center transition-colors ${
          engaged
            ? "border-sky-400/90 bg-slate-900/65 shadow-[0_0_20px_rgba(56,189,248,0.35)]"
            : "border-slate-300/45 bg-slate-950/45"
        } backdrop-blur-sm`}
      >
        {/* Directional arrows */}
        <span className="absolute top-1.5 text-[10px] text-slate-300/70 font-pixel">▲</span>
        <span className="absolute bottom-1.5 text-[10px] text-slate-300/70 font-pixel">▼</span>
        <span className="absolute left-2 text-[10px] text-slate-300/70 font-pixel">◀</span>
        <span className="absolute right-2 text-[10px] text-slate-300/70 font-pixel">▶</span>

        {/* Thumb knob */}
        <div
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px)`,
          }}
          className={`w-11 h-11 rounded-full border-2 transition-colors ${
            engaged
              ? "bg-sky-400/85 border-white shadow-lg"
              : "bg-slate-200/65 border-white/80"
          }`}
        />
      </div>
      <div className="mt-1 flex justify-center">
        <span className="px-1.5 py-0.5 rounded bg-slate-950/65 font-pixel text-[8px] text-slate-100">
          MOVE
        </span>
      </div>
    </div>
  );
}
