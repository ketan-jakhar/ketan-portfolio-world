import { describe, expect, it } from "vitest";
import {
  EXPERIENCE,
  HOBBIES,
  MAP_COLS,
  MAP_ROWS,
  PROFILE,
  SIDE_PROJECTS,
  SKILL_CATEGORIES,
  ZONES,
} from "@/data/portfolio";
import { INTERIORS } from "@/data/interiors";
import { buildWorldMap } from "@/game/systems/mapData";
import { buildStructuredData, SITE_URL } from "@/lib/seo";

describe("portfolio data integrity", () => {
  it("celebrates Chittorgarh hometown with zero Jaipur mentions", () => {
    expect(PROFILE.hometown).toContain("Chittorgarh");
    expect(PROFILE.worldName).toBe("Ketan's World");
    expect(PROFILE.worldName.toLowerCase()).not.toContain("ketan city");
    expect(PROFILE.currentCompany).toBe("SEPHORA");
    expect(JSON.stringify(PROFILE).toLowerCase()).not.toContain("jaipur");
  });

  it("includes all 5 experience entries and 9 skill categories", () => {
    expect(Object.keys(EXPERIENCE)).toEqual([
      "sephora",
      "dashclicks",
      "resourceplan",
      "zeltalabs",
      "demons",
    ]);
    expect(SKILL_CATEGORIES).toHaveLength(9);
  });

  it("includes extra personal content (side projects, hobbies, fun facts, availability)", () => {
    expect(SIDE_PROJECTS.length).toBeGreaterThanOrEqual(3);
    expect(HOBBIES.length).toBeGreaterThanOrEqual(4);
    expect(PROFILE.funFacts.length).toBeGreaterThanOrEqual(3);
    expect(PROFILE.availability.length).toBeGreaterThan(0);
  });

  it("marks Sephora as current Fullstack AI Engineer and DashClicks as previous", () => {
    expect(EXPERIENCE.sephora.role).toBe("Fullstack AI Engineer");
    expect(EXPERIENCE.sephora.badge).toBe("CURRENT");
    expect(EXPERIENCE.dashclicks.badge).toBe("PREVIOUS");
    expect(PROFILE.availability.toLowerCase()).toContain("consulting");
    expect(PROFILE.availability.toLowerCase()).not.toContain("full-time");
  });

  it("attributes every scoreboard metric to its specific company", () => {
    for (const m of PROFILE.tickerMetrics) {
      expect(m.company.trim().length).toBeGreaterThan(0);
    }
    const assetsMetric = PROFILE.tickerMetrics.find((m) => m.value === "$4M+");
    const cqrsMetric = PROFILE.tickerMetrics.find((m) => m.label.includes("CQRS"));
    const kafkaMetric = PROFILE.tickerMetrics.find((m) => m.label.includes("KAFKA"));
    expect(assetsMetric?.company).toContain("UnTrade");
    expect(assetsMetric?.company).toContain("ZeltaLabs");
    expect(cqrsMetric?.company).toContain("UnTrade");
    expect(cqrsMetric?.company).toContain("ZeltaLabs");
    expect(kafkaMetric?.company).toContain("UnTrade");
  });

  it("maps every single one of the 9 skill domains to its own Skills Lab terminal", () => {
    const skillStations = INTERIORS.skills.stations
      .filter((s) => s.action.kind === "skill")
      .map((s) => (s.action as { kind: "skill"; categoryId: string }).categoryId);
    for (const cat of SKILL_CATEGORIES) {
      expect(skillStations).toContain(cat.id);
    }
  });

  it("blocks entire building footprints and rear alleys so player never walks behind buildings", () => {
    const map = buildWorldMap();
    for (const b of map.buildings) {
      // Every single tile of the rendered building must be solid
      for (let r = b.tileY; r < b.tileY + b.h; r++) {
        for (let c = b.tileX; c < b.tileX + b.w; c++) {
          expect(map.solidGrid[r][c]).toBe(true);
        }
      }
      if (b.zoneId === "contact") {
        expect(map.solidGrid[41][b.doorX]).toBe(true);
      } else {
        expect(map.solidGrid[b.tileY - 1][b.doorX]).toBe(true);
      }
      // Doorway mat itself must always remain walkable
      expect(map.solidGrid[b.doorY][b.doorX]).toBe(false);
    }
  });

  it("generates valid SEO structured data with zero Jaipur mentions", () => {
    const jsonLd = buildStructuredData();
    const serialized = JSON.stringify(jsonLd);
    expect(SITE_URL).toMatch(/^https:\/\//);
    expect(serialized).toContain("Person");
    expect(serialized).toContain("WebSite");
    expect(serialized).toContain("ProfilePage");
    expect(serialized).toContain("SEPHORA");
    expect(serialized).toContain("Chittorgarh");
    expect(serialized.toLowerCase()).not.toContain("jaipur");
  });

  it("has walkable spawn tiles for every zone inside map bounds", () => {
    const map = buildWorldMap();
    for (const z of ZONES) {
      expect(z.spawnTile.x).toBeGreaterThanOrEqual(0);
      expect(z.spawnTile.x).toBeLessThan(MAP_COLS);
      expect(z.spawnTile.y).toBeGreaterThanOrEqual(0);
      expect(z.spawnTile.y).toBeLessThan(MAP_ROWS);
      expect(map.solidGrid[z.spawnTile.y][z.spawnTile.x]).toBe(false);
    }
  });
});
