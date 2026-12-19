"use client";

import { Trophy, X } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";

export default function ToastNotification() {
  const toast = useGameStore((s) => s.toast);
  const dismissToast = useGameStore((s) => s.dismissToast);

  if (!toast) return null;

  return (
    <div className="no-print fixed top-20 md:top-14 right-4 z-40 max-w-xs pointer-events-auto animate-toast-in">
      <div
        className="gta-panel p-3 flex items-start gap-2.5"
        style={{ borderColor: toast.accent || "#10b981" }}
      >
        <Trophy
          className="w-4 h-4 shrink-0 mt-0.5"
          style={{ color: toast.accent || "#10b981" }}
        />
        <div className="min-w-0 flex-1">
          <div className="font-pixel text-[10px] leading-snug">{toast.title}</div>
          {toast.subtitle && (
            <p className="text-[11px] gta-muted mt-0.5 leading-snug">{toast.subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="opacity-60 hover:opacity-100 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
