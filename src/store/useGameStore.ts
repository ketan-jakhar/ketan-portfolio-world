"use client";

import { create } from "zustand";
import {
  EXPLORABLE_ZONE_IDS,
  ZONE_MAP,
  type NpcDefinition,
  type ZoneId,
} from "@/data/portfolio";
import { eventBus, type InteractablePayload, type ThemeMode } from "@/game/events";

import type { InteriorStation } from "@/data/interiors";

export type ActiveModal =
  | null
  | { type: "zone"; zoneId: ZoneId }
  | { type: "station"; station: InteriorStation }
  | { type: "experience"; key: "sephora" | "dashclicks" | "resourceplan" | "zeltalabs" | "demons" }
  | { type: "skill"; categoryId: string }
  | { type: "project"; projectId: string }
  | { type: "rag" }
  | { type: "cqrs" }
  | { type: "arcade"; tab?: "snake" | "match" | "shooter" | "flapper" | "platformer" }
  | { type: "cv" }
  | { type: "map" }
  | { type: "stats" }
  | { type: "menu" }
  | { type: "about" }
  | { type: "projects" }
  | { type: "hobbies" }
  | { type: "funfacts" }
  | { type: "contact" }
  | { type: "education" }
  | { type: "npc"; npc: NpcDefinition };

export interface ToastMessage {
  id: number;
  title: string;
  subtitle?: string;
  accent?: string;
}

function applyHtmlTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("ketan-theme", theme);
  } catch {
    // ignore storage failures
  }
}

interface GameState {
  gameReady: boolean;
  playerTileX: number;
  playerTileY: number;
  playerFacing: "down" | "up" | "left" | "right";
  activeZoneId: ZoneId;
  currentInteriorId: ZoneId | null;
  zoneBanner: { zoneId: ZoneId; key: number } | null;
  discoveredZones: ZoneId[];
  nearbyInteractable: InteractablePayload | null;
  modal: ActiveModal;
  theme: ThemeMode; // "light" = City Day, "dark" = City Night
  muted: boolean;
  showHints: boolean;
  bugsSquashed: number;
  bugsTotal: number;
  chaiBoostUntil: number;
  toast: ToastMessage | null;
  explorerAchieved: boolean;
  radarOpenMobile: boolean;
  aboutExpanded: boolean;
  skillsFloorOpen: boolean;

  setGameReady: (ready: boolean) => void;
  setPlayerPosition: (tileX: number, tileY: number, facing: "down" | "up" | "left" | "right") => void;
  enterZone: (zoneId: ZoneId) => void;
  setCurrentInterior: (zoneId: ZoneId | null) => void;
  exitInterior: () => void;
  enterBuilding: (zoneId: ZoneId) => void;
  clearZoneBanner: () => void;
  setNearbyInteractable: (payload: InteractablePayload | null) => void;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  setTheme: (theme: ThemeMode, silent?: boolean) => void;
  toggleTheme: () => void;
  hydrateTheme: () => void;
  toggleMute: () => void;
  toggleHints: () => void;
  setBugsSquashed: (count: number, total: number) => void;
  activateChaiBoost: () => void;
  showToast: (title: string, subtitle?: string, accent?: string) => void;
  dismissToast: () => void;
  teleportTo: (zoneId: ZoneId, openAfter?: boolean) => void;
  setRadarOpenMobile: (open: boolean) => void;
  setAboutExpanded: (open: boolean) => void;
  setSkillsFloorOpen: (open: boolean) => void;
}

let toastSeq = 0;
let bannerSeq = 0;

export const useGameStore = create<GameState>((set, get) => ({
  gameReady: false,
  playerTileX: 28,
  playerTileY: 26,
  playerFacing: "down",
  activeZoneId: "hub",
  currentInteriorId: null,
  zoneBanner: null,
  discoveredZones: [],
  nearbyInteractable: null,
  modal: null,
  theme: "light", // Light mode = bright sunlit Day!
  muted: true,
  showHints: true,
  bugsSquashed: 0,
  bugsTotal: 3,
  chaiBoostUntil: 0,
  toast: null,
  explorerAchieved: false,
  radarOpenMobile: false,
  aboutExpanded: false,
  skillsFloorOpen: false,

  setGameReady: (ready) => set({ gameReady: ready }),

  setPlayerPosition: (tileX, tileY, facing) =>
    set({ playerTileX: tileX, playerTileY: tileY, playerFacing: facing }),

  enterZone: (zoneId) => {
    const state = get();
    const isExplorable = zoneId !== "hub";
    const alreadyDiscovered = state.discoveredZones.includes(zoneId);
    const nextDiscovered =
      isExplorable && !alreadyDiscovered
        ? [...state.discoveredZones, zoneId]
        : state.discoveredZones;

    const justCompletedAll =
      !state.explorerAchieved &&
      nextDiscovered.length >= EXPLORABLE_ZONE_IDS.length;

    const zoneChanged = state.activeZoneId !== zoneId;

    set({
      activeZoneId: zoneId,
      discoveredZones: nextDiscovered,
      zoneBanner: zoneChanged ? { zoneId, key: ++bannerSeq } : state.zoneBanner,
      explorerAchieved: state.explorerAchieved || justCompletedAll,
    });

    if (justCompletedAll) {
      get().showToast(
        "★ 5-STAR CITY EXPLORER!",
        "You explored every building on the map!",
        "#38bdf8"
      );
    }
  },

  setCurrentInterior: (zoneId) => {
    set({ currentInteriorId: zoneId, nearbyInteractable: null });
    if (zoneId) {
      get().enterZone(zoneId);
    }
  },

  enterBuilding: (zoneId) => {
    eventBus.emit("world:pause", false);
    set({ modal: null, radarOpenMobile: false });
    eventBus.emit("world:enterBuilding", zoneId);
  },

  exitInterior: () => {
    eventBus.emit("world:pause", false);
    set({ modal: null, nearbyInteractable: null });
    eventBus.emit("world:exitBuilding");
  },

  clearZoneBanner: () => set({ zoneBanner: null }),

  setNearbyInteractable: (payload) => set({ nearbyInteractable: payload }),

  openModal: (modal) => {
    eventBus.emit("world:pause", modal !== null);
    set({ modal, aboutExpanded: false });
  },

  closeModal: () => {
    eventBus.emit("world:pause", false);
    set({ modal: null });
  },

  setTheme: (theme, silent = false) => {
    applyHtmlTheme(theme);
    eventBus.emit("world:setTheme", theme);
    set({ theme });
    if (!silent) {
      get().showToast(
        theme === "light" ? "☀️ Light Mode · City Day" : "🌙 Dark Mode · City Night",
        theme === "light"
          ? "Bright sunlit streets across the map"
          : "City streetlamps, traffic lights & towers lit up",
        theme === "light" ? "#f59e0b" : "#38bdf8"
      );
    }
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === "light" ? "dark" : "light";
    get().setTheme(next);
  },

  hydrateTheme: () => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem("ketan-theme");
      const initial: ThemeMode =
        saved === "dark" || saved === "light" ? saved : "light";
      applyHtmlTheme(initial);
      set({ theme: initial });
      eventBus.emit("world:setTheme", initial);
    } catch {
      applyHtmlTheme("light");
    }
  },

  toggleMute: () => set((s) => ({ muted: !s.muted })),

  toggleHints: () =>
    set((s) => {
      const next = !s.showHints;
      eventBus.emit("world:toggleHints", next);
      return { showHints: next };
    }),

  setBugsSquashed: (count, total) => {
    set({ bugsSquashed: count, bugsTotal: total });
    if (count >= total) {
      get().showToast(
        "QA HERO! All 3 Jira Bugs Triaged",
        "Auto-resolved by Triage-9000 Agent",
        "#f472b6"
      );
    } else {
      get().showToast(
        `Jira Bug Triaged (${count}/${total})`,
        "TypeScript + Node.js agent at work!",
        "#f472b6"
      );
    }
  },

  activateChaiBoost: () => {
    set({ chaiBoostUntil: Date.now() + 10_000 });
    get().showToast(
      "Chai Boost! +42% Speed",
      "10 seconds of caffeine fuel",
      "#fbbf24"
    );
  },

  showToast: (title, subtitle, accent = "#10b981") => {
    const id = ++toastSeq;
    set({ toast: { id, title, subtitle, accent } });
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        if (get().toast?.id === id) {
          set({ toast: null });
        }
      }, 3600);
    }
  },

  dismissToast: () => set({ toast: null }),

  teleportTo: (zoneId, openAfter = false) => {
    eventBus.emit("world:pause", false);
    eventBus.emit("world:teleport", zoneId);
    const zone = ZONE_MAP[zoneId];
    set({
      modal: openAfter ? { type: "zone", zoneId } : null,
      radarOpenMobile: false,
    });
    if (!openAfter) {
      get().showToast(`Warped to ${zone.shortName}`, zone.title, zone.accent);
    }
  },

  setRadarOpenMobile: (open) => set({ radarOpenMobile: open }),
  setAboutExpanded: (open) => set({ aboutExpanded: open }),
  setSkillsFloorOpen: (open) => set({ skillsFloorOpen: open }),
}));
