import { describe, expect, it } from "vitest";
import { findPath } from "@/game/systems/pathfinding";

describe("A* pathfinding", () => {
  it("routes around a solid wall obstacle", () => {
    const cols = 10;
    const rows = 10;
    const blocked = new Set(["4,2", "4,3", "4,4", "4,5"]);
    const isWalkable = (x: number, y: number) => !blocked.has(`${x},${y}`);

    const path = findPath({ x: 2, y: 3 }, { x: 6, y: 3 }, cols, rows, isWalkable);
    expect(path.length).toBeGreaterThan(4);
    expect(path[path.length - 1]).toEqual({ x: 6, y: 3 });
    for (const step of path) {
      expect(blocked.has(`${step.x},${step.y}`)).toBe(false);
    }
  });

  it("picks nearest walkable tile when clicking inside a solid building", () => {
    const isWalkable = (x: number, y: number) => !(x >= 3 && x <= 5 && y >= 3 && y <= 5);
    const path = findPath({ x: 1, y: 4 }, { x: 4, y: 4 }, 10, 10, isWalkable);
    expect(path.length).toBeGreaterThan(0);
    const last = path[path.length - 1];
    expect(isWalkable(last.x, last.y)).toBe(true);
  });
});
