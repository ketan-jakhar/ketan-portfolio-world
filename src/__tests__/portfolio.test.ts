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
import { NPC_SPRITE_BY_ID } from "@/game/systems/textures";
import { buildStructuredData, SITE_URL } from "@/lib/seo";
import { validateContact, buildMailtoHref } from "@/lib/contact";

describe("portfolio data integrity", () => {
  it("celebrates Chittorgarh hometown (allowing Jaipur only for LNMIIT college)", () => {
    expect(PROFILE.hometown).toContain("Chittorgarh");
    expect(PROFILE.name).toBe("Ketan Jakhar");
    expect(PROFILE.currentCompany).toBe("SEPHORA");
    expect(PROFILE.hometown.toLowerCase()).not.toContain("jaipur");
    expect(PROFILE.education.location).toContain("Jaipur");
    expect(PROFILE.educationHistory).toHaveLength(3);
    expect(PROFILE.educationHistory[0].institution).toBe(PROFILE.education.institution);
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

  it("links Skills Lab Floor 1 stations and elevator up to the full 9-domain Floor 2 view", () => {
    const f1SkillStations = INTERIORS.skills.stations
      .filter((s) => s.action.kind === "skill")
      .map((s) => (s.action as { kind: "skill"; categoryId: string }).categoryId);
    expect(f1SkillStations.length).toBeGreaterThanOrEqual(4);
    expect(SKILL_CATEGORIES).toHaveLength(9);
    expect(INTERIORS.skills.stations.some((s) => s.prop === "elevator" && s.action.kind === "floor" && s.action.targetFloor === 2)).toBe(true);
  });

  it("blocks entire building footprints and rear alleys so player never walks behind buildings", () => {
    const map = buildWorldMap();
    for (const b of map.buildings) {
      for (let r = b.tileY; r < b.tileY + b.h; r++) {
        for (let c = b.tileX; c < b.tileX + b.w; c++) {
          expect(map.solidGrid[r][c]).toBe(true);
        }
      }
      if (b.doorY < b.tileY) {
        expect(map.solidGrid[b.tileY + b.h][b.doorX]).toBe(true);
      } else {
        expect(map.solidGrid[b.tileY - 1][b.doorX]).toBe(true);
      }
      // Doorway mat itself must always remain walkable
      expect(map.solidGrid[b.doorY][b.doorX]).toBe(false);
    }
  });

  it("places a central fountain with solid basin and multi-storey building floors", () => {
    const map = buildWorldMap();
    expect(map.fountain.centerTileX).toBe(32);
    expect(map.fountain.centerTileY).toBe(24);
    expect(map.solidGrid[map.fountain.centerTileY][map.fountain.centerTileX]).toBe(true);
    expect(map.parkedCarCount).toBeGreaterThanOrEqual(4);
    // Multi-storey interiors have aligned elevators going up & down
    for (const id of ["hub", "work", "skills", "education"] as const) {
      expect(INTERIORS[id].upperFloor).toBeDefined();
      expect(INTERIORS[id].stations.some((s) => s.prop === "elevator" && s.action.kind === "floor" && s.action.targetFloor === 2)).toBe(true);
      expect(INTERIORS[id].upperFloor!.stations.some((s) => s.prop === "elevator" && s.action.kind === "floor" && s.action.targetFloor === 1)).toBe(true);
    }
  });

  it("enforces solid collision on curved fountain basin, planters, lamps, zero duplicate prop overlaps, and clear spawns/wander nodes", () => {
    const map = buildWorldMap();
    const f = map.fountain;
    // Inner basin core is solid while the 4 empty diagonal corners remain walkable
    for (let r = f.tileY; r < f.tileY + f.h; r++) {
      for (let c = f.tileX; c < f.tileX + f.w; c++) {
        const isCorner =
          (r === f.tileY || r === f.tileY + f.h - 1) &&
          (c === f.tileX || c === f.tileX + f.w - 1);
        expect(map.solidGrid[r][c]).toBe(!isCorner);
      }
    }
    const seen = new Map<string, string>();
    for (const p of map.props) {
      const k = `${p.tileX},${p.tileY}`;
      if (seen.has(k)) {
        // Only intentional overlap is bike sitting inside bike rack
        expect([seen.get(k), p.kind]).toEqual(["bikerack", "bike_red"]);
      }
      seen.set(k, p.kind);
      if (p.kind === "flower" || p.kind === "lamp" || p.kind.startsWith("parked_") || p.kind === "bench" || p.kind === "stall_amber" || p.kind === "stall_blue") {
        expect(p.solid).toBe(true);
        expect(map.solidGrid[p.tileY][p.tileX]).toBe(true);
      }
    }
    for (const w of map.wanderNodes) {
      expect(map.solidGrid[w.y][w.x]).toBe(false);
    }
    for (const z of ZONES) {
      expect(map.solidGrid[z.spawnTile.y][z.spawnTile.x]).toBe(false);
    }
  });

  it("validates contact form payloads strictly and builds mailto fallback links", () => {
    const bad = validateContact({ name: "A", email: "not-an-email", message: "short" });
    expect(bad.name).toBeDefined();
    expect(bad.email).toBeDefined();
    expect(bad.message).toBeDefined();

    const good = validateContact({
      name: "Alex Rivera",
      email: "alex@example.com",
      message: "Would love to discuss an AI agent consulting project.",
    });
    expect(Object.keys(good)).toHaveLength(0);

    const href = buildMailtoHref("ketanjakhar29@gmail.com", {
      name: "Alex",
      email: "alex@example.com",
      topic: "AI Consulting",
      message: "Hello Ketan!",
    });
    expect(href).toContain("mailto:ketanjakhar29@gmail.com");
    expect(href).toContain("AI%20Consulting");
  });

  it("generates valid SEO structured data keeping Chittorgarh as hometown", () => {
    const jsonLd = buildStructuredData();
    const serialized = JSON.stringify(jsonLd);
    expect(SITE_URL).toMatch(/^https:\/\//);
    expect(serialized).toContain("Person");
    expect(serialized).toContain("WebSite");
    expect(serialized).toContain("ProfilePage");
    expect(serialized).toContain("Sephora");
    expect(serialized).toContain("makesOffer");
    expect(serialized).toContain("hasOccupation");
    expect(serialized).toContain("/opengraph-image");
    expect(serialized).toContain("Chittorgarh");
    expect(PROFILE.hometown.toLowerCase()).not.toContain("jaipur");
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

  it("gives every interior unique workspace props, mapped NPC sprites, and zero duplicate solid tiles", () => {
    // Work HQ F2 has 4 distinct cubicles & round conference table
    const workF2Props = INTERIORS.work.upperFloor!.decor.map((d) => d.prop);
    expect(workF2Props).toContain("cubicle_dev");
    expect(workF2Props).toContain("cubicle_design");
    expect(workF2Props).toContain("cubicle_ai");
    expect(workF2Props).toContain("cubicle_qa");
    expect(workF2Props).toContain("round_table");

    // Contact Cafe has 4 distinct tables
    const cafeProps = INTERIORS.contact.decor.map((d) => d.prop);
    expect(cafeProps).toContain("cafe_laptop");
    expect(cafeProps).toContain("cafe_sketch");
    expect(cafeProps).toContain("cafe_pair");
    expect(cafeProps).toContain("cafe_reader");

    // Every indoor NPC has an explicit sprite mapping & zero overlapping solid tiles per floor
    for (const bp of Object.values(INTERIORS)) {
      const floors = bp.upperFloor ? [bp, bp.upperFloor] : [bp];
      for (const fl of floors) {
        const occupied = new Set<string>();
        for (const d of fl.decor) {
          if (!d.solid) continue;
          const k = `${d.tileX},${d.tileY}`;
          expect(occupied.has(k), `${bp.id} duplicate solid decor at ${k}`).toBe(false);
          occupied.add(k);
        }
        for (const npc of fl.npcs) {
          expect(NPC_SPRITE_BY_ID[npc.id], `Missing sprite mapping for ${npc.id}`).toBeDefined();
          const k = `${npc.tileX},${npc.tileY}`;
          expect(occupied.has(k), `${bp.id} NPC ${npc.id} overlaps solid decor at ${k}`).toBe(false);
          occupied.add(k);
        }
      }
    }
  });
});
