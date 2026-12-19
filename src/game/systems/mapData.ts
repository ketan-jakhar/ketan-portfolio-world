import * as Phaser from "phaser";
import { MAP_COLS, MAP_ROWS, type ZoneId } from "@/data/portfolio";

export type TileKind =
  | "grass"
  | "sidewalk"
  | "road_h"
  | "road_v"
  | "intersection"
  | "crosswalk_h"
  | "crosswalk_v"
  | "plaza"
  | "tech"
  | "water"
  | "bridge"
  | "rail";

export interface BuildingPlacement {
  zoneId: ZoneId;
  textureKey: string;
  tileX: number;
  tileY: number;
  w: number;
  h: number;
  solidX: number;
  solidY: number;
  solidW: number;
  solidH: number;
  doorX: number;
  doorY: number;
  label: string;
  accent: string;
}

export interface PropPlacement {
  kind: "tree" | "bush" | "flower" | "lamp" | "bench" | "sign" | "traffic" | "umbrella";
  tileX: number;
  tileY: number;
  solid: boolean;
  signText?: string;
}

export interface SkillBoothPlacement {
  categoryId: string;
  label: string;
  color: string;
  tileX: number;
  tileY: number;
}

export interface WorldMapData {
  cols: number;
  rows: number;
  tiles: TileKind[][];
  solidGrid: boolean[][];
  buildings: BuildingPlacement[];
  props: PropPlacement[];
  skillBooths: SkillBoothPlacement[];
  lanternTiles: { x: number; y: number }[];
  bugSpawns: { x: number; y: number }[];
  railTrackX: number;
  carRoadYs: number[];
}

export function buildWorldMap(): WorldMapData {
  const tiles: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => "grass" as TileKind)
  );
  const solidGrid: boolean[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => false)
  );

  const fillRect = (x: number, y: number, w: number, h: number, kind: TileKind) => {
    for (let r = Math.max(0, y); r < Math.min(MAP_ROWS, y + h); r++) {
      for (let c = Math.max(0, x); c < Math.min(MAP_COLS, x + w); c++) {
        tiles[r][c] = kind;
      }
    }
  };

  const setSolidRect = (x: number, y: number, w: number, h: number, solid = true) => {
    for (let r = Math.max(0, y); r < Math.min(MAP_ROWS, y + h); r++) {
      for (let c = Math.max(0, x); c < Math.min(MAP_COLS, x + w); c++) {
        solidGrid[r][c] = solid;
      }
    }
  };

  // Organic riverfront boundary framing a real cohesive coastal tech city
  fillRect(0, 0, MAP_COLS, 2, "water");
  fillRect(0, MAP_ROWS - 3, MAP_COLS, 3, "water");
  fillRect(0, 0, 2, MAP_ROWS, "water");
  fillRect(MAP_COLS - 2, 0, 2, MAP_ROWS, "water");
  fillRect(2, 43, 14, 2, "water");
  fillRect(42, 43, 20, 2, "water");
  fillRect(2, 2, 5, 1, "water");
  fillRect(57, 2, 5, 1, "water");
  setSolidRect(0, 0, MAP_COLS, 2, true);
  setSolidRect(0, MAP_ROWS - 3, MAP_COLS, 3, true);
  setSolidRect(0, 0, 2, MAP_ROWS, true);
  setSolidRect(MAP_COLS - 2, 0, 2, MAP_ROWS, true);
  setSolidRect(2, 43, 14, 2, true);
  setSolidRect(42, 43, 20, 2, true);
  setSolidRect(2, 2, 5, 1, true);
  setSolidRect(57, 2, 5, 1, true);

  // Cohesive Sidewalk & Urban Block Architecture (Buildings lined up ONE AFTER ANOTHER!)
  // North-West Tech Row (WORK + SKILLS sharing one unified block & sidewalk!)
  fillRect(4, 4, 23, 10, "sidewalk");
  fillRect(5, 10, 21, 3, "tech");

  // North-East Maker & Arcade Row (PROJECTS + ARCADE side-by-side sharing one unified block!)
  fillRect(31, 4, 25, 10, "sidewalk");
  fillRect(32, 10, 23, 3, "tech");

  // Mid-West Collegiate Quad (EDUCATION campus block)
  fillRect(4, 18, 15, 10, "plaza");

  // Central Downtown Mixed-Use Row (ABOUT ME + HOBBIES sitting RIGHT BESIDE EACH OTHER!)
  fillRect(22, 18, 25, 10, "plaza");
  fillRect(23, 19, 23, 8, "sidewalk");

  // East Scenic Urban Park overlooking the Metro Express
  fillRect(49, 18, 8, 10, "grass");
  fillRect(51, 20, 4, 5, "water");
  setSolidRect(51, 20, 4, 5, true);

  // South Waterfront Boardwalk & CONTACT Plaza
  fillRect(16, 33, 26, 10, "plaza");
  fillRect(18, 34, 22, 8, "sidewalk");

  // Scenic West Park Pond + Wooden Pedestrian Bridge connecting directly to Contact boardwalk!
  fillRect(7, 33, 7, 6, "water");
  fillRect(6, 34, 9, 4, "water");
  setSolidRect(7, 33, 7, 6, true);
  setSolidRect(6, 34, 9, 4, true);
  fillRect(6, 35, 9, 2, "bridge");
  setSolidRect(6, 35, 9, 2, false);

  // Consistent, Realistic City Avenue Network (NOT a repetitive 3x3 grid!)
  // Two primary horizontal avenues
  fillRect(3, 15, 55, 2, "road_h"); // Innovation Blvd
  fillRect(3, 29, 55, 2, "road_h"); // Downtown Main St

  // Staggered vertical boulevards (offset T-junction creates authentic city flow!)
  fillRect(28, 3, 2, 12, "road_v");  // Upper North Ave (between Tech Row & Arcade Row!)
  fillRect(20, 17, 2, 14, "road_v"); // West Mid Ave (between Education Quad & Downtown Row!)
  fillRect(47, 17, 2, 14, "road_v"); // East Park Rd (alongside Downtown Row & Metro Park!)

  // Intersections & Zebra Crosswalks aligned cleanly
  [[28, 15], [20, 15], [47, 15], [20, 29], [47, 29]].forEach(([x, y]) =>
    fillRect(x, y, 2, 2, "intersection")
  );
  fillRect(27, 15, 1, 2, "crosswalk_v");
  fillRect(30, 15, 1, 2, "crosswalk_v");
  fillRect(28, 14, 2, 1, "crosswalk_h");
  fillRect(20, 17, 2, 1, "crosswalk_h");
  fillRect(47, 17, 2, 1, "crosswalk_h");
  fillRect(20, 28, 2, 1, "crosswalk_h");
  fillRect(47, 28, 2, 1, "crosswalk_h");
  fillRect(28, 29, 2, 2, "crosswalk_v");

  // Grand Pedestrian Walkways linking blocks seamlessly
  fillRect(28, 31, 3, 4, "sidewalk");
  fillRect(15, 35, 3, 2, "plaza");
  fillRect(2, 35, 4, 2, "sidewalk");

  // High-speed Metro Express elevated rail corridor on the East edge
  const railTrackX = 59;
  fillRect(railTrackX, 2, 1, MAP_ROWS - 5, "rail");
  setSolidRect(railTrackX, 2, 1, MAP_ROWS - 5, true);

  // 8 Cohesive, Side-by-Side Detailed City Buildings (EVERY single one has a full walkable interior!)
  const buildings: BuildingPlacement[] = [
    // Row 1 Left Block: WORK right beside SKILLS!
    {
      zoneId: "work",
      textureKey: "bldg_sephora",
      tileX: 5,
      tileY: 5,
      w: 10,
      h: 6,
      solidX: 5,
      solidY: 5,
      solidW: 10,
      solidH: 5,
      doorX: 10,
      doorY: 11,
      label: "WORK",
      accent: "#a78bfa",
    },
    {
      zoneId: "skills",
      textureKey: "bldg_zeltalabs",
      tileX: 17,
      tileY: 5,
      w: 9,
      h: 6,
      solidX: 17,
      solidY: 5,
      solidW: 9,
      solidH: 5,
      doorX: 21,
      doorY: 11,
      label: "SKILLS",
      accent: "#38bdf8",
    },
    // Row 1 Right Block: PROJECTS right beside ARCADE (Mini Games)!
    {
      zoneId: "projects",
      textureKey: "bldg_dashclicks",
      tileX: 33,
      tileY: 5,
      w: 9,
      h: 6,
      solidX: 33,
      solidY: 5,
      solidW: 9,
      solidH: 5,
      doorX: 37,
      doorY: 11,
      label: "PROJECTS",
      accent: "#f472b6",
    },
    {
      zoneId: "arcade",
      textureKey: "bldg_arcade",
      tileX: 44,
      tileY: 5,
      w: 10,
      h: 6,
      solidX: 44,
      solidY: 5,
      solidW: 10,
      solidH: 5,
      doorX: 49,
      doorY: 11,
      label: "ARCADE",
      accent: "#ec4899",
    },
    // Row 2 Left: EDUCATION Campus Quad
    {
      zoneId: "education",
      textureKey: "bldg_lnmiit",
      tileX: 7,
      tileY: 19,
      w: 9,
      h: 6,
      solidX: 7,
      solidY: 19,
      solidW: 9,
      solidH: 5,
      doorX: 11,
      doorY: 25,
      label: "EDUCATION",
      accent: "#ef4444",
    },
    // Row 2 Center Block: ABOUT ME right beside HOBBIES!
    {
      zoneId: "hub",
      textureKey: "bldg_about",
      tileX: 24,
      tileY: 20,
      w: 8,
      h: 5,
      solidX: 24,
      solidY: 20,
      solidW: 8,
      solidH: 4,
      doorX: 28,
      doorY: 25,
      label: "ABOUT ME",
      accent: "#38bdf8",
    },
    {
      zoneId: "hobbies",
      textureKey: "bldg_resourceplan",
      tileX: 34,
      tileY: 19,
      w: 9,
      h: 6,
      solidX: 34,
      solidY: 19,
      solidW: 9,
      solidH: 5,
      doorX: 39,
      doorY: 25,
      label: "HOBBIES",
      accent: "#fb923c",
    },
    // Row 3 Waterfront Promenade: CONTACT Espresso Hub!
    {
      zoneId: "contact",
      textureKey: "bldg_contact",
      tileX: 25,
      tileY: 36,
      w: 9,
      h: 5,
      solidX: 25,
      solidY: 37,
      solidW: 9,
      solidH: 4,
      doorX: 29,
      doorY: 35,
      label: "CONTACT",
      accent: "#10b981",
    },
  ];

  buildings.forEach((b) => {
    // Make 100% of the building's rendered footprint (b.w × b.h) solid so walking up NEVER goes behind the wall/roof!
    setSolidRect(b.tileX, b.tileY, b.w, b.h, true);
    // Also block narrow rear alley strips behind buildings so player never walks behind tall roofs
    if (b.zoneId !== "contact") {
      setSolidRect(b.tileX, b.tileY - 1, b.w, 1, true);
    }
    solidGrid[b.doorY][b.doorX] = false;
  });
  // Also close off the hidden rear strip behind CONTACT
  setSolidRect(25, 41, 9, 1, true);
  // Also block the northern grass margin row (y=3) behind north tech/arcade blocks for a crisp skyline edge
  setSolidRect(4, 3, 23, 1, true);
  setSolidRect(31, 3, 25, 1, true);
  // Also close narrow rear strip behind Education / About / Hobbies (row 18)
  setSolidRect(7, 18, 9, 1, true);
  setSolidRect(24, 18, 19, 1, true);

  const props: PropPlacement[] = [];
  const addProp = (p: PropPlacement) => {
    props.push(p);
    if (p.solid) setSolidRect(p.tileX, p.tileY, 1, 1, true);
  };

  // Consistent Traffic Lights at every real intersection
  [
    [19, 14], [27, 14], [30, 14], [46, 14],
    [19, 28], [22, 28], [46, 28], [49, 28],
  ].forEach(([x, y]) => addProp({ kind: "traffic", tileX: x, tileY: y, solid: true }));

  // Cafe Patio Umbrellas along Hobbies & Contact Waterfront
  [
    [20, 35], [22, 39], [36, 35], [38, 39],
    [43, 25], [44, 21],
  ].forEach(([x, y]) => addProp({ kind: "umbrella", tileX: x, tileY: y, solid: true }));

  // Rhythmic park & waterfront benches
  [
    [24, 26], [32, 26], [20, 33], [38, 33],
    [5, 25], [50, 26],
  ].forEach(([x, y]) => addProp({ kind: "bench", tileX: x, tileY: y, solid: true }));

  // Lush rhythmic street trees (guaranteed solid collision!)
  [
    [3, 5], [3, 11], [15, 7], [26, 7], [31, 7], [42, 7], [55, 7], [55, 11],
    [4, 20], [17, 20], [17, 25], [50, 19], [55, 19], [55, 25],
    [4, 33], [4, 39], [16, 40], [41, 34], [41, 40],
    [46, 34], [52, 34], [55, 39], [61, 8], [61, 20], [61, 34],
  ].forEach(([x, y]) => addProp({ kind: "tree", tileX: x, tileY: y, solid: true }));

  // Visual perimeter hedges neatly sealing rear alleys behind buildings
  [
    [5, 4], [7, 4], [9, 4], [11, 4], [13, 4], [17, 4], [19, 4], [21, 4], [23, 4], [25, 4],
    [33, 4], [35, 4], [37, 4], [39, 4], [41, 4], [44, 4], [46, 4], [48, 4], [50, 4], [52, 4],
    [7, 18], [9, 18], [11, 18], [13, 18], [15, 18],
    [24, 18], [26, 18], [28, 18], [30, 18], [34, 18], [36, 18], [38, 18], [40, 18], [42, 18],
    [25, 41], [27, 41], [29, 41], [31, 41], [33, 41],
  ].forEach(([x, y]) => addProp({ kind: "bush", tileX: x, tileY: y, solid: true }));

  // Colorful flowerbeds lining the plazas
  [
    [26, 26], [37, 26], [24, 33], [35, 33],
    [13, 26], [49, 24], [22, 41], [36, 41],
  ].forEach(([x, y]) => addProp({ kind: "flower", tileX: x, tileY: y, solid: false }));

  // Cohesive Boulevard Streetlamps
  const lanternCoords = [
    [6, 14], [14, 14], [23, 14], [34, 14], [41, 14], [52, 14],
    [6, 28], [14, 28], [26, 28], [35, 28], [42, 28], [52, 28],
    [23, 34], [35, 34], [18, 41], [39, 41], [6, 33], [14, 33],
  ];
  const lanternTiles: { x: number; y: number }[] = [];
  lanternCoords.forEach(([x, y]) => {
    addProp({ kind: "lamp", tileX: x, tileY: y, solid: false });
    lanternTiles.push({ x, y });
  });

  const bugSpawns = [
    { x: 6, y: 12 },
    { x: 13, y: 12 },
    { x: 15, y: 13 },
  ];

  return {
    cols: MAP_COLS,
    rows: MAP_ROWS,
    tiles,
    solidGrid,
    buildings,
    props,
    skillBooths: [],
    lanternTiles,
    bugSpawns,
    railTrackX,
    carRoadYs: [15.5, 29.5],
  };
}
