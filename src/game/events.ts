import type { NpcDefinition, ZoneId } from "@/data/portfolio";
import type { InteriorStation } from "@/data/interiors";

export type ThemeMode = "light" | "dark";

export interface InteractablePayload {
  kind: "zone" | "npc" | "station" | "exit";
  id: string;
  label: string;
  zoneId?: ZoneId;
  npc?: NpcDefinition;
  station?: InteriorStation;
}

export interface PlayerPositionPayload {
  tileX: number;
  tileY: number;
  facing: "down" | "up" | "left" | "right";
}

type EventMap = {
  "game:ready": undefined;
  "player:moved": PlayerPositionPayload;
  "zone:entered": ZoneId;
  "interior:changed": ZoneId | null;
  "interior:floorChanged": { zoneId: ZoneId; floor: 1 | 2 };
  "interior:openStation": string;
  "interior:requestFloor": { zoneId: ZoneId; floor: 1 | 2 };
  "interact:available": InteractablePayload | null;
  "interact:triggered": InteractablePayload;
  "bug:squashed": { count: number; total: number };
  "chai:drunk": undefined;
  "world:teleport": ZoneId;
  "world:enterBuilding": ZoneId;
  "world:exitBuilding": undefined;
  "world:setTheme": ThemeMode;
  "world:triggerInteract": undefined;
  "world:setJoystick": { x: number; y: number };
  "world:setSprint": boolean;
  "world:pause": boolean;
  "world:toggleHints": boolean;
  "skills:floorOpen": boolean;
  "skills:returnToF1": undefined;
};

type Listener<K extends keyof EventMap> = (payload: EventMap[K]) => void;

class TypedEventBus {
  private listeners: Map<keyof EventMap, Set<Listener<keyof EventMap>>> = new Map();

  on<K extends keyof EventMap>(event: K, fn: Listener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(fn as Listener<keyof EventMap>);
    return () => this.off(event, fn);
  }

  off<K extends keyof EventMap>(event: K, fn: Listener<K>): void {
    this.listeners.get(event)?.delete(fn as Listener<keyof EventMap>);
  }

  emit<K extends keyof EventMap>(
    event: K,
    ...args: EventMap[K] extends undefined ? [] : [EventMap[K]]
  ): void {
    const set = this.listeners.get(event);
    if (!set) return;
    const payload = args[0] as EventMap[K];
    set.forEach((fn) => fn(payload));
  }
}

export const eventBus = new TypedEventBus();
