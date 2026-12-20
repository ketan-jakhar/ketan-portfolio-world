"use client";

import { useEffect, useRef } from "react";
import { eventBus } from "@/game/events";
import { retroAudio } from "@/game/systems/audio";
import { useGameStore } from "@/store/useGameStore";
import { ZONE_MAP, type ZoneId } from "@/data/portfolio";
import type * as Phaser from "phaser";
import { protectEditableKeyboard } from "@/lib/input";

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    useGameStore.getState().hydrateTheme();

    let destroyed = false;
    let gameInstance: Phaser.Game | null = null;
    const unprotectKeyboard = protectEditableKeyboard(() => {
      gameInstance?.scene.getScenes(false).forEach((scene) => scene.input.keyboard?.resetKeys());
    });

    retroAudio.bindMuteGetter(() => useGameStore.getState().muted);

    const unsubs = [
      eventBus.on("game:ready", () => {
        useGameStore.getState().setGameReady(true);

        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const view = params.get("view");
          const zoneParam = params.get("zone") as ZoneId | null;
          if (view === "cv") {
            useGameStore.getState().openModal({ type: "cv" });
          } else if (view === "arcade") {
            useGameStore.getState().openModal({ type: "arcade" });
          } else if (view === "about") {
            useGameStore.getState().openModal({ type: "about" });
          } else if (view === "projects") {
            useGameStore.getState().openModal({ type: "projects" });
          } else if (view === "hobbies") {
            useGameStore.getState().openModal({ type: "hobbies" });
          } else if (view === "contact") {
            useGameStore.getState().openModal({ type: "contact" });
          } else if (zoneParam && ZONE_MAP[zoneParam]) {
            useGameStore.getState().teleportTo(zoneParam, true);
          }
        }
      }),
      eventBus.on("player:moved", ({ tileX, tileY, facing }) => {
        useGameStore.getState().setPlayerPosition(tileX, tileY, facing);
      }),
      eventBus.on("zone:entered", (zoneId) => {
        useGameStore.getState().enterZone(zoneId);
      }),
      eventBus.on("interact:available", (payload) => {
        useGameStore.getState().setNearbyInteractable(payload);
      }),
      eventBus.on("interior:changed", (zoneId) => {
        useGameStore.getState().setCurrentInterior(zoneId);
        if (zoneId !== "skills") {
          useGameStore.getState().setSkillsFloorOpen(false);
        }
      }),
      eventBus.on("skills:floorOpen", (open) => {
        useGameStore.getState().setSkillsFloorOpen(open);
      }),
      eventBus.on("interact:triggered", (payload) => {
        if (payload.kind === "npc" && payload.npc) {
          useGameStore.getState().openModal({ type: "npc", npc: payload.npc });
        } else if (payload.kind === "station" && payload.station) {
          const action = payload.station.action;
          const store = useGameStore.getState();
          if (action.kind === "experience") store.openModal({ type: "experience", key: action.key });
          else if (action.kind === "skill") store.openModal({ type: "skill", categoryId: action.categoryId });
          else if (action.kind === "all_skills") store.openModal({ type: "zone", zoneId: "skills" });
          else if (action.kind === "project") store.openModal({ type: "project", projectId: action.projectId });
          else if (action.kind === "all_projects") store.openModal({ type: "projects" });
          else if (action.kind === "rag") store.openModal({ type: "rag" });
          else if (action.kind === "cqrs") store.openModal({ type: "cqrs" });
          else if (action.kind === "arcade") store.openModal({ type: "arcade", tab: action.tab });
          else if (action.kind === "about") store.openModal({ type: "about" });
          else if (action.kind === "education") store.openModal({ type: "education" });
          else if (action.kind === "hobbies") store.openModal({ type: "hobbies" });
          else if (action.kind === "funfacts") store.openModal({ type: "funfacts" });
          else if (action.kind === "contact") store.openModal({ type: "contact" });
          else if (action.kind === "cv") store.openModal({ type: "cv" });
        } else if (payload.zoneId) {
          useGameStore.getState().enterBuilding(payload.zoneId);
        }
      }),
      eventBus.on("bug:squashed", ({ count, total }) => {
        useGameStore.getState().setBugsSquashed(count, total);
      }),
      eventBus.on("chai:drunk", () => {
        useGameStore.getState().activateChaiBoost();
      }),
    ];

    import("@/game/createGame").then(({ createPortfolioGame }) => {
      if (destroyed || !containerRef.current) return;
      gameInstance = createPortfolioGame(containerRef.current);
    });

    const onVisibility = () => {
      if (!gameInstance?.loop) return;
      if (document.hidden) gameInstance.loop.sleep();
      else gameInstance.loop.wake();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      destroyed = true;
      unprotectKeyboard();
      document.removeEventListener("visibilitychange", onVisibility);
      unsubs.forEach((u) => u());
      if (gameInstance) {
        gameInstance.destroy(true);
        gameInstance = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full z-0 touch-none"
      aria-label="Ketan Jakhar — Interactive portfolio world"
    />
  );
}
