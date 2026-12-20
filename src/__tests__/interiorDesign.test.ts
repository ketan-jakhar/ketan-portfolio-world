import { describe, expect, it } from "vitest";
import { INTERIORS } from "@/data/interiors";
import { designWalls, personDesign } from "@/data/interiorDesign";
import type { ZoneId } from "@/data/portfolio";

describe("interior architectural plans", () => {
  for (const [zone, bp] of Object.entries(INTERIORS)) {
    for (const floor of [1, 2] as const) {
      const plan = floor === 1 ? bp : bp.upperFloor;
      if (!plan) continue;
      it(`${zone} floor ${floor} keeps walls and people within the room`, () => {
        const walls = designWalls(zone as ZoneId, floor);
        const occupied = new Set<string>();
        for (const wall of walls) {
          for (let i = 0; i < wall.length; i++) {
            const x = wall.x + (wall.axis === "x" ? i : 0);
            const y = wall.y + (wall.axis === "y" ? i : 0);
            expect(x).toBeGreaterThan(0);
            expect(x).toBeLessThan(bp.cols - 1);
            expect(y).toBeGreaterThan(1);
            expect(y).toBeLessThan(bp.rows - 1);
            if (wall.solid) occupied.add(`${x},${y}`);
          }
        }
        const people = new Set<string>();
        for (const npc of plan.npcs) {
          const tile = `${npc.tileX},${npc.tileY}`;
          expect(npc.tileX).toBeGreaterThan(0);
          expect(npc.tileX).toBeLessThan(bp.cols - 1);
          expect(npc.tileY).toBeGreaterThan(1);
          expect(npc.tileY).toBeLessThan(bp.rows - 1);
          expect(occupied.has(tile), npc.id).toBe(false);
          expect(people.has(tile), npc.id).toBe(false);
          people.add(tile);
          expect(personDesign(npc.id, npc.role, npc.facing).activity).toBeTruthy();
        }
      });
    }
  }
});
