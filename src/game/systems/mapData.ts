import { MAP_COLS, MAP_ROWS, type ZoneId } from "@/data/portfolio";

export type TileKind =
  | "grass"
  | "sidewalk"
  | "plaza"
  | "plaza_mosaic"
  | "road_h"
  | "road_v"
  | "intersection"
  | "crosswalk_h"
  | "crosswalk_v"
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
  floors?: number;
}

export interface PropPlacement {
  kind:
    | "tree"
    | "bush"
    | "flower"
    | "lamp"
    | "bench"
    | "sign"
    | "traffic"
    | "umbrella"
    | "server"
    | "bikerack"
    | "bike_red"
    | "bike_blue"
    | "bike_mint"
    | "scooter"
    | "fence_h"
    | "fence_pillar"
    | "concrete_fence_h"
    | "concrete_fence_v"
    | "concrete_pillar"
    | "stall_amber"
    | "stall_blue"
    | "noticeboard"
    | "postbox"
    | "birdhouse"
    | "boat"
    | "lilypad"
    | "parked_taxi"
    | "parked_ev"
    | "parked_suv"
    | "parked_van"
    | "parked_sedan";
  tileX: number;
  tileY: number;
  solid: boolean;
  flipX?: boolean;
}

export interface FountainPlacement {
  tileX: number;
  tileY: number;
  w: number;
  h: number;
  centerTileX: number;
  centerTileY: number;
}

export interface WorldMapData {
  cols: number;
  rows: number;
  tiles: TileKind[][];
  solidGrid: boolean[][];
  buildings: BuildingPlacement[];
  props: PropPlacement[];
  fountain: FountainPlacement;
  lanternTiles: { x: number; y: number }[];
  railTrackX: number;
  carRoadYs: number[];
  wanderNodes: { x: number; y: number }[];
  parkedCarCount: number;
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

  // Scenic coastal waterfront perimeter framing the city
  fillRect(0, 0, MAP_COLS, 2, "water");
  fillRect(0, MAP_ROWS - 3, MAP_COLS, 3, "water");
  fillRect(0, 0, 2, MAP_ROWS, "water");
  fillRect(MAP_COLS - 2, 0, 2, MAP_ROWS, "water");
  fillRect(2, 43, 8, 2, "water");
  fillRect(52, 43, 10, 2, "water");
  setSolidRect(0, 0, MAP_COLS, 2, true);
  setSolidRect(0, MAP_ROWS - 3, MAP_COLS, 3, true);
  setSolidRect(0, 0, 2, MAP_ROWS, true);
  setSolidRect(MAP_COLS - 2, 0, 2, MAP_ROWS, true);
  setSolidRect(2, 43, 8, 2, true);
  setSolidRect(52, 43, 10, 2, true);

  // =========================================================================
  // CENTRAL PARK (exact heart of the city!)
  // =========================================================================
  fillRect(23, 17, 18, 14, "sidewalk");
  fillRect(25, 19, 14, 10, "plaza");
  // Cardinal promenade arms leading from avenues right into the fountain rim
  fillRect(30, 17, 4, 2, "plaza");
  fillRect(30, 29, 4, 2, "plaza");
  fillRect(23, 22, 2, 4, "plaza");
  fillRect(39, 22, 2, 4, "plaza");

  // Lush open corner garden lawn beds inside Central Park (blue-circle mosaic blocks removed!)
  [
    [26, 19], [27, 19], [28, 19], [26, 20],
    [35, 19], [36, 19], [37, 19], [37, 20],
    [26, 27], [26, 28], [27, 28], [28, 28],
    [35, 28], [36, 28], [37, 28], [37, 27],
  ].forEach(([c, r]) => {
    tiles[r][c] = "grass";
  });

  const fountain: FountainPlacement = {
    tileX: 29,
    tileY: 22,
    w: 6,
    h: 4,
    centerTileX: 32,
    centerTileY: 24,
  };
  // Solid curved fountain basin (exact ellipse match — 4 outer corners left walkable!)
  setSolidRect(fountain.tileX, fountain.tileY, fountain.w, fountain.h, true);
  solidGrid[fountain.tileY][fountain.tileX] = false;
  solidGrid[fountain.tileY][fountain.tileX + fountain.w - 1] = false;
  solidGrid[fountain.tileY + fountain.h - 1][fountain.tileX] = false;
  solidGrid[fountain.tileY + fountain.h - 1][fountain.tileX + fountain.w - 1] = false;

  // Single clean inner grass strip framing the entire Central Park (1 row only, zero doubled rows!)
  for (let c = 25; c <= 38; c++) {
    if (c < 30 || c > 33) {
      tiles[18][c] = "grass";
      tiles[29][c] = "grass";
    }
  }
  for (let r = 19; r <= 28; r++) {
    if (r < 22 || r > 25) {
      tiles[r][25] = "grass";
      tiles[r][38] = "grass";
    }
  }

  // =========================================================================
  // SURROUNDING COHESIVE SIDEWALK BLOCKS (clustered closely around center!)
  // =========================================================================
  // North Block: WORK + SKILLS + PROJECTS
  fillRect(5, 4, 50, 10, "sidewalk");
  // West Block: EDUCATION Quad
  fillRect(5, 17, 15, 14, "sidewalk");
  fillRect(6, 19, 13, 9, "plaza");
  // East Block: ARCADE Hall
  fillRect(44, 17, 13, 14, "sidewalk");
  // South Block: ABOUT ME + CONTACT + HOBBIES (facing the fountain!)
  fillRect(6, 34, 50, 9, "sidewalk");
  fillRect(24, 34, 15, 2, "plaza");

  // Decorative park pond & wooden footbridge on far South-West edge
  fillRect(2, 34, 4, 6, "water");
  setSolidRect(2, 34, 4, 6, true);
  fillRect(2, 36, 5, 2, "bridge");
  setSolidRect(2, 36, 5, 2, false);

  // Ring Avenue Network — END-TO-END horizontal boulevards (x=0..63) with bridges over water!
  fillRect(2, 14, MAP_COLS - 4, 3, "road_h"); // North Boulevard (edge to edge)
  fillRect(2, 31, MAP_COLS - 4, 3, "road_h"); // South Boulevard (edge to edge)
  fillRect(20, 17, 3, 14, "road_v"); // West Avenue
  fillRect(41, 17, 3, 14, "road_v"); // East Avenue

  // Wide stone/timber road bridges connecting both horizontal boulevards over west & east water!
  fillRect(0, 14, 3, 3, "bridge");
  fillRect(MAP_COLS - 3, 14, 3, 3, "bridge");
  fillRect(0, 31, 3, 3, "bridge");
  fillRect(MAP_COLS - 3, 31, 3, 3, "bridge");
  setSolidRect(0, 14, 3, 3, false);
  setSolidRect(MAP_COLS - 3, 14, 3, 3, false);
  setSolidRect(0, 31, 3, 3, false);
  setSolidRect(MAP_COLS - 3, 31, 3, 3, false);

  // Direct roadside plaza entry walkways from every building door straight to the curb!
  fillRect(11, 11, 3, 3, "plaza"); // WORK -> North Blvd
  fillRect(30, 11, 3, 3, "plaza"); // SKILLS -> North Blvd
  fillRect(47, 11, 3, 3, "plaza"); // PROJECTS -> North Blvd
  fillRect(11, 26, 3, 5, "plaza"); // EDUCATION -> South Blvd
  fillRect(49, 26, 3, 5, "plaza"); // GAMING ARCADE -> South Blvd
  fillRect(12, 34, 3, 2, "plaza"); // ABOUT ME -> South Blvd
  fillRect(30, 34, 3, 2, "plaza"); // CONTACT -> South Blvd
  fillRect(48, 34, 3, 2, "plaza"); // HOBBIES -> South Blvd

  // Clean 3x3 intersections
  [[20, 14], [41, 14], [20, 31], [41, 31]].forEach(([x, y]) =>
    fillRect(x, y, 3, 3, "intersection")
  );
  // Crosswalks linking every surrounding block directly to Central Park!
  fillRect(30, 14, 3, 3, "crosswalk_v");
  fillRect(30, 31, 3, 3, "crosswalk_v");
  fillRect(20, 22, 3, 3, "crosswalk_h");
  fillRect(41, 22, 3, 3, "crosswalk_h");
  fillRect(11, 14, 2, 3, "crosswalk_v");
  fillRect(48, 14, 2, 3, "crosswalk_v");
  fillRect(12, 31, 2, 3, "crosswalk_v");
  fillRect(48, 31, 2, 3, "crosswalk_v");

  // Express Metro Rail along East edge (with level crossings on both boulevards!)
  const railTrackX = 59;
  fillRect(railTrackX, 2, 1, MAP_ROWS - 5, "rail");
  fillRect(railTrackX, 14, 1, 3, "crosswalk_h");
  fillRect(railTrackX, 31, 1, 3, "crosswalk_h");

  // =========================================================================
  // 8 PORTFOLIO BUILDINGS ARRANGED AROUND THE CENTRAL FOUNTAIN
  // =========================================================================
  const buildings: BuildingPlacement[] = [
    // North Block
    {
      zoneId: "work",
      textureKey: "bldg_sephora",
      tileX: 7,
      tileY: 5,
      w: 10,
      h: 6,
      solidX: 7,
      solidY: 5,
      solidW: 10,
      solidH: 6,
      doorX: 12,
      doorY: 11,
      label: "WORK",
      accent: "#a78bfa",
      floors: 2,
    },
    {
      zoneId: "skills",
      textureKey: "bldg_zeltalabs",
      tileX: 27,
      tileY: 5,
      w: 9,
      h: 6,
      solidX: 27,
      solidY: 5,
      solidW: 9,
      solidH: 6,
      doorX: 31,
      doorY: 11,
      label: "SKILLS",
      accent: "#38bdf8",
      floors: 2,
    },
    {
      zoneId: "projects",
      textureKey: "bldg_dashclicks",
      tileX: 44,
      tileY: 5,
      w: 9,
      h: 6,
      solidX: 44,
      solidY: 5,
      solidW: 9,
      solidH: 6,
      doorX: 48,
      doorY: 11,
      label: "PROJECTS",
      accent: "#f472b6",
      floors: 2,
    },
    // West Block
    {
      zoneId: "education",
      textureKey: "bldg_lnmiit",
      tileX: 8,
      tileY: 20,
      w: 9,
      h: 6,
      solidX: 8,
      solidY: 20,
      solidW: 9,
      solidH: 6,
      doorX: 12,
      doorY: 26,
      label: "EDUCATION",
      accent: "#ef4444",
      floors: 2,
    },
    // East Block
    {
      zoneId: "arcade",
      textureKey: "bldg_arcade",
      tileX: 45,
      tileY: 20,
      w: 10,
      h: 6,
      solidX: 45,
      solidY: 20,
      solidW: 10,
      solidH: 6,
      doorX: 50,
      doorY: 26,
      label: "GAMING ARCADE",
      accent: "#ec4899",
      floors: 1,
    },
    // South Block (facing the Central Fountain!)
    {
      zoneId: "hub",
      textureKey: "bldg_about",
      tileX: 9,
      tileY: 36,
      w: 8,
      h: 5,
      solidX: 9,
      solidY: 36,
      solidW: 8,
      solidH: 5,
      doorX: 13,
      doorY: 35,
      label: "ABOUT ME",
      accent: "#38bdf8",
      floors: 2,
    },
    {
      zoneId: "contact",
      textureKey: "bldg_contact",
      tileX: 27,
      tileY: 36,
      w: 9,
      h: 5,
      solidX: 27,
      solidY: 36,
      solidW: 9,
      solidH: 5,
      doorX: 31,
      doorY: 35,
      label: "CONTACT",
      accent: "#10b981",
      floors: 1,
    },
    {
      zoneId: "hobbies",
      textureKey: "bldg_resourceplan",
      tileX: 45,
      tileY: 36,
      w: 9,
      h: 5,
      solidX: 45,
      solidY: 36,
      solidW: 9,
      solidH: 5,
      doorX: 49,
      doorY: 35,
      label: "HOBBIES",
      accent: "#fb923c",
      floors: 1,
    },
  ];

  // Solid full footprints + blocked rear alleys so player never walks behind any roof
  buildings.forEach((b) => {
    setSolidRect(b.tileX, b.tileY, b.w, b.h, true);
    if (b.doorY < b.tileY) {
      // North-facing building: block south rear strip
      setSolidRect(b.tileX, b.tileY + b.h, b.w, 1, true);
    } else {
      // South-facing building: block north rear strip
      setSolidRect(b.tileX, b.tileY - 1, b.w, 1, true);
    }
    solidGrid[b.doorY][b.doorX] = false;
  });

  // Clean skyline rear edges
  setSolidRect(5, 3, 50, 1, true);
  setSolidRect(8, 19, 9, 1, true);
  setSolidRect(45, 19, 10, 1, true);

  const props: PropPlacement[] = [];
  const addProp = (p: PropPlacement) => {
    props.push(p);
    if (p.solid) setSolidRect(p.tileX, p.tileY, 1, 1, true);
  };

  // Traffic lights at the 4 central ring intersections (clear of 3-tile roads & noticeboards)
  [
    [19, 13], [24, 13], [40, 13], [44, 13],
    [19, 30], [23, 30], [40, 30], [44, 30],
  ].forEach(([x, y]) => addProp({ kind: "traffic", tileX: x, tileY: y, solid: true }));

  // Benches arranged naturally inside Central Park & side plazas
  [
    [28, 19], [35, 19], [27, 27], [36, 27],
    [16, 27], [46, 27], [22, 35], [40, 35],
  ].forEach(([x, y]) => addProp({ kind: "bench", tileX: x, tileY: y, solid: true }));

  // Cafe patio umbrellas near Hobbies & Contact terrace
  [
    [22, 38], [41, 38], [43, 35], [55, 36], [19, 38],
  ].forEach(([x, y]) => addProp({ kind: "umbrella", tileX: x, tileY: y, solid: true }));

  // Lush street trees framing the plaza & boulevards (solid collision!)
  [
    [5, 8], [19, 7], [23, 7], [39, 7], [54, 8],
    [6, 19], [18, 20], [44, 19], [56, 20], [56, 28],
    [6, 28], [7, 37], [19, 40], [24, 40], [39, 40], [55, 40],
    [61, 8], [61, 20], [61, 32],
  ].forEach(([x, y]) => addProp({ kind: "tree", tileX: x, tileY: y, solid: true }));

  // Perimeter hedges neatly sealing rear alleys
  [
    [7, 4], [9, 4], [11, 4], [13, 4], [15, 4],
    [27, 4], [29, 4], [31, 4], [33, 4], [35, 4],
    [44, 4], [46, 4], [48, 4], [50, 4], [52, 4],
    [8, 19], [10, 19], [12, 19], [14, 19], [16, 19],
    [45, 19], [47, 19], [49, 19], [51, 19], [53, 19],
    [9, 41], [11, 41], [13, 41], [15, 41],
    [27, 41], [29, 41], [31, 41], [33, 41], [35, 41],
    [45, 41], [47, 41], [49, 41], [51, 41], [53, 41],
  ].forEach(([x, y]) => addProp({ kind: "bush", tileX: x, tileY: y, solid: true }));

  // Colorful flower planters symmetrically framing the North & South park entrances
  [
    [29, 19], [34, 19], [29, 28], [34, 28],
    [26, 35], [36, 35],
  ].forEach(([x, y]) => addProp({ kind: "flower", tileX: x, tileY: y, solid: true }));

  // Cohesive Streetlamps (shifted cleanly clear of 3-tile roads, parked cars & park fence corners!)
  const lanternCoords = [
    [6, 13], [15, 13], [26, 13], [36, 13], [45, 13], [54, 13],
    [23, 18], [40, 18], [23, 29], [40, 29],
    [8, 30], [17, 30], [46, 30], [54, 30],
    [23, 34], [38, 34], [17, 34], [44, 34],
  ];
  const lanternTiles: { x: number; y: number }[] = [];
  lanternCoords.forEach(([x, y]) => {
    addProp({ kind: "lamp", tileX: x, tileY: y, solid: true });
    lanternTiles.push({ x, y });
  });

  // Outdoor Server Cabinets beside Work & Skills
  addProp({ kind: "server", tileX: 17, tileY: 9, solid: true });
  addProp({ kind: "server", tileX: 37, tileY: 9, solid: true });

  // OUTER RING: Fancy architectural concrete balustrade fence & bollard pillars
  // (Wide open cardinal entrances at x=30..33 N/S and y=22..25 W/E!)
  [25, 26, 27, 28, 35, 36, 37, 38].forEach((x) => {
    addProp({ kind: "concrete_fence_h", tileX: x, tileY: 17, solid: true });
    addProp({ kind: "concrete_fence_h", tileX: x, tileY: 30, solid: true });
  });
  [18, 19, 20, 21, 26, 27, 28, 29].forEach((y) => {
    addProp({ kind: "concrete_fence_v", tileX: 24, tileY: y, solid: true });
    addProp({ kind: "concrete_fence_v", tileX: 39, tileY: y, solid: true });
  });
  [
    [24, 17], [29, 17], [34, 17], [39, 17],
    [24, 30], [29, 30], [34, 30], [39, 30],
  ].forEach(([x, y]) => addProp({ kind: "concrete_pillar", tileX: x, tileY: y, solid: true }));

  // INNER RING: Single crisp row of grass hedge fencing inside the concrete balustrade!
  [25, 26, 27, 28, 29, 34, 35, 36, 37, 38].forEach((x) => {
    addProp({ kind: "bush", tileX: x, tileY: 18, solid: true });
    addProp({ kind: "bush", tileX: x, tileY: 29, solid: true });
  });
  [19, 20, 21, 26, 27, 28].forEach((y) => {
    addProp({ kind: "bush", tileX: 25, tileY: y, solid: true });
    addProp({ kind: "bush", tileX: 38, tileY: y, solid: true });
  });

  // Cozy Market / Chai Street Stalls neatly inside the park corners (clear of grass ring!)
  addProp({ kind: "stall_amber", tileX: 26, tileY: 20, solid: true });
  addProp({ kind: "stall_blue", tileX: 37, tileY: 20, solid: true });

  // Community Notice Boards, Vintage Postbox & Birdhouses (placed in side alcoves — clear of footpaths!)
  addProp({ kind: "noticeboard", tileX: 23, tileY: 10, solid: true });
  addProp({ kind: "noticeboard", tileX: 39, tileY: 10, solid: true });
  addProp({ kind: "postbox", tileX: 25, tileY: 36, solid: true });
  addProp({ kind: "birdhouse", tileX: 19, tileY: 12, solid: true });
  addProp({ kind: "birdhouse", tileX: 43, tileY: 12, solid: true });
  addProp({ kind: "birdhouse", tileX: 24, tileY: 38, solid: true });

  // Fixed Dedicated Bike & Scooter Parking Bays (NEVER blocking main footpaths!)
  // Bay 1: East side of Work HQ
  addProp({ kind: "bikerack", tileX: 18, tileY: 11, solid: false });
  addProp({ kind: "bike_red", tileX: 18, tileY: 11, solid: true });
  addProp({ kind: "bike_blue", tileX: 19, tileY: 11, solid: true });
  // Bay 2: Beside Skills Lab side corners
  addProp({ kind: "bike_mint", tileX: 25, tileY: 11, solid: true });
  addProp({ kind: "scooter", tileX: 38, tileY: 11, solid: true, flipX: true });
  // Bay 3: Beside Projects Studio east yard
  addProp({ kind: "bike_red", tileX: 54, tileY: 11, solid: true, flipX: true });
  addProp({ kind: "scooter", tileX: 55, tileY: 11, solid: true, flipX: true });
  // Bay 4: Education & Gaming Arcade side yards (clear of south walkways!)
  addProp({ kind: "bike_blue", tileX: 18, tileY: 24, solid: true });
  addProp({ kind: "scooter", tileX: 44, tileY: 24, solid: true });
  addProp({ kind: "bike_red", tileX: 56, tileY: 24, solid: true, flipX: true });
  // Bay 5: South side yards (clear of y=34..35 footpaths!)
  addProp({ kind: "bike_mint", tileX: 18, tileY: 37, solid: true });
  addProp({ kind: "scooter", tileX: 43, tileY: 37, solid: true, flipX: true });
  addProp({ kind: "bike_blue", tileX: 55, tileY: 38, solid: true, flipX: true });

  // Larger Moored Wooden Boats & Water Lilies along the scenic waterfront!
  addProp({ kind: "boat", tileX: 6, tileY: 45, solid: false });
  addProp({ kind: "boat", tileX: 15, tileY: 45, solid: false });
  addProp({ kind: "boat", tileX: 36, tileY: 45, solid: false });
  addProp({ kind: "boat", tileX: 48, tileY: 45, solid: false });
  addProp({ kind: "boat", tileX: 56, tileY: 45, solid: false });
  addProp({ kind: "lilypad", tileX: 3, tileY: 35, solid: false });
  addProp({ kind: "lilypad", tileX: 4, tileY: 38, solid: false });
  addProp({ kind: "lilypad", tileX: 22, tileY: 46, solid: false });
  addProp({ kind: "lilypad", tileX: 42, tileY: 46, solid: false });

  // Parked Cars in neat curb parking bays!
  let parkedCarCount = 0;
  const addParkedCar = (
    kind: "parked_taxi" | "parked_ev" | "parked_suv" | "parked_van" | "parked_sedan",
    tileX: number,
    tileY: number,
    flipX = false
  ) => {
    addProp({ kind, tileX, tileY, solid: true, flipX });
    if (tileX - 1 >= 0) solidGrid[tileY][tileX - 1] = true;
    if (tileX + 1 < MAP_COLS) solidGrid[tileY][tileX + 1] = true;
    parkedCarCount++;
  };
  addParkedCar("parked_sedan", 8, 13);
  addParkedCar("parked_ev", 28, 13, true);
  addParkedCar("parked_suv", 52, 13);
  addParkedCar("parked_taxi", 11, 34, true);
  addParkedCar("parked_van", 36, 34);
  addParkedCar("parked_ev", 51, 34, true);

  // Strict perimeter plaza ring loop for wandering NPCs & animals (never crosses the fountain!)
  const wanderNodes = [
    { x: 27, y: 21 },
    { x: 32, y: 20 },
    { x: 36, y: 21 },
    { x: 36, y: 24 },
    { x: 36, y: 26 },
    { x: 32, y: 27 },
    { x: 27, y: 26 },
    { x: 27, y: 24 },
  ];

  return {
    cols: MAP_COLS,
    rows: MAP_ROWS,
    tiles,
    solidGrid,
    buildings,
    props,
    fountain,
    lanternTiles,
    railTrackX,
    carRoadYs: [15.5, 32.5],
    wanderNodes,
    parkedCarCount,
  };
}
