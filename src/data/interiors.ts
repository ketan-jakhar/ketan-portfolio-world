import type { NpcDefinition, ZoneId } from "@/data/portfolio";

export type InteriorId = Exclude<ZoneId, "hub">;

export type StationAction =
  | { kind: "experience"; key: "sephora" | "dashclicks" | "resourceplan" | "zeltalabs" | "demons" }
  | { kind: "skill"; categoryId: string }
  | { kind: "all_skills" }
  | { kind: "project"; projectId: string }
  | { kind: "all_projects" }
  | { kind: "rag" }
  | { kind: "cqrs" }
  | { kind: "arcade"; tab?: "snake" | "match" | "shooter" | "flapper" | "platformer" }
  | { kind: "about" }
  | { kind: "education" }
  | { kind: "hobbies" }
  | { kind: "funfacts" }
  | { kind: "contact" }
  | { kind: "cv" }
  | { kind: "chai" }
  | { kind: "floor"; targetFloor: 1 | 2 };

export type InteriorPropKey =
  | "desk"
  | "screen"
  | "trophy"
  | "bar"
  | "shelf"
  | "stairs_up"
  | "stairs_down"
  | "arcade_cab"
  | "elevator"
  | "ps_station"
  | "cricket_corner"
  | "vinyl_turntable"
  | "mountain_poster"
  | "cinema_screen"
  | "cafe_counter"
  | "school_board"
  | "book_table";

export interface InteriorStation {
  id: string;
  label: string;
  prompt: string;
  tileX: number;
  tileY: number;
  color: string;
  prop: InteriorPropKey;
  logoKey?: string;
  dateLabel?: string;
  action: StationAction;
}

export interface InteriorDecor {
  prop:
    | "plant"
    | "sofa"
    | "shelf"
    | "desk"
    | "server"
    | "table"
    | "meeting_table"
    | "lamp_floor"
    | "cabinet"
    | "arcade_cab"
    | "reception"
    | "cubicle"
    | "cubicle_dev"
    | "cubicle_design"
    | "cubicle_ai"
    | "cubicle_qa"
    | "round_table"
    | "water_cooler"
    | "printer"
    | "cafe_laptop"
    | "cafe_sketch"
    | "cafe_pair"
    | "cafe_reader"
    | "condiment_stand"
    | "coffee_machine"
    | "ps_station"
    | "cricket_corner"
    | "vinyl_turntable"
    | "mountain_poster"
    | "cinema_screen"
    | "cafe_counter"
    | "school_board"
    | "book_table";
  tileX: number;
  tileY: number;
  solid?: boolean;
}

export interface InteriorFloorData {
  title: string;
  subtitle: string;
  stations: InteriorStation[];
  decor: InteriorDecor[];
  npcs: NpcDefinition[];
}

export interface InteriorBlueprint {
  id: ZoneId;
  title: string;
  subtitle: string;
  theme: "loft" | "office" | "cyber" | "gallery" | "arcade" | "library" | "lounge" | "concierge";
  accent: string;
  cols: number;
  rows: number;
  floorHex: number;
  floorAltHex: number;
  wallHex: number;
  wallTopHex: number;
  rugHex: number;
  exitTile: { x: number; y: number };
  spawnTile: { x: number; y: number };
  stations: InteriorStation[];
  decor: InteriorDecor[];
  npcs: NpcDefinition[];
  upperFloor?: InteriorFloorData;
}

export const INTERIORS: Record<ZoneId, InteriorBlueprint> = {
  hub: {
    id: "hub",
    title: "About Me · Floor 1",
    subtitle: "Bio, résumé, and elevator to Floor 2",
    theme: "loft",
    accent: "#38bdf8",
    cols: 24,
    rows: 15,
    floorHex: 0xdcc09d,
    floorAltHex: 0xd3b590,
    wallHex: 0x334155,
    wallTopHex: 0x0f172a,
    rugHex: 0x0284c7,
    exitTile: { x: 12, y: 13 },
    spawnTile: { x: 12, y: 11 },
    stations: [
      { id: "about-bio", label: "MY STORY", prompt: "Press E · Read Bio", tileX: 6, tileY: 6, color: "#38bdf8", prop: "desk", action: { kind: "about" } },
      { id: "about-cv", label: "FULL CV", prompt: "Press E · View Résumé", tileX: 12, tileY: 5, color: "#10b981", prop: "screen", action: { kind: "cv" } },
      { id: "about-up", label: "ELEVATOR · F2", prompt: "Press E · Floor 2", tileX: 20, tileY: 9, color: "#fbbf24", prop: "elevator", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 21, tileY: 3, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 9, solid: true },
      { prop: "table", tileX: 6, tileY: 9, solid: true },
      { prop: "sofa", tileX: 4, tileY: 11, solid: true },
      { prop: "sofa", tileX: 8, tileY: 11, solid: true },
      { prop: "cabinet", tileX: 16, tileY: 12, solid: true },
      { prop: "plant", tileX: 2, tileY: 12, solid: true },
      { prop: "plant", tileX: 21, tileY: 12, solid: true },
      { prop: "shelf", tileX: 5, tileY: 2, solid: true },
      { prop: "shelf", tileX: 15, tileY: 2, solid: true },
    ],
    npcs: [
      {
        id: "about-host",
        name: "Host",
        role: "About Loft",
        tileX: 15,
        tileY: 8,
        color: "#38bdf8",
        accent: "#fbbf24",
        greeting: "Hi there!",
        lines: ["Check the desk for a quick bio and résumé, or take the elevator up for fun facts."],
        linkedZoneId: "hub",
      },
    ],
    upperFloor: {
      title: "About Me · Floor 2",
      subtitle: "Quick facts & say hi",
      stations: [
        { id: "about-down", label: "ELEVATOR · F1", prompt: "Press E · Floor 1", tileX: 20, tileY: 9, color: "#38bdf8", prop: "elevator", action: { kind: "floor", targetFloor: 1 } },
        { id: "about-facts", label: "FUN FACTS", prompt: "Press E · Fun Facts", tileX: 8, tileY: 5, color: "#f59e0b", prop: "trophy", action: { kind: "funfacts" } },
        { id: "about-contact", label: "SAY HI", prompt: "Press E · Contact", tileX: 14, tileY: 5, color: "#f472b6", prop: "bar", action: { kind: "contact" } },
      ],
      decor: [
        { prop: "plant", tileX: 2, tileY: 3, solid: true },
        { prop: "plant", tileX: 21, tileY: 3, solid: true },
        { prop: "lamp_floor", tileX: 3, tileY: 9, solid: true },
        { prop: "table", tileX: 10, tileY: 10, solid: true },
        { prop: "sofa", tileX: 7, tileY: 10, solid: true },
        { prop: "sofa", tileX: 13, tileY: 10, solid: true },
        { prop: "cabinet", tileX: 16, tileY: 12, solid: true },
        { prop: "shelf", tileX: 18, tileY: 2, solid: true },
      ],
      npcs: [],
    },
  },
  work: {
    id: "work",
    title: "Work HQ · Floor 1",
    subtitle: "Reception lobby, all 5 companies & elevator to Floor 2",
    theme: "office",
    accent: "#a78bfa",
    cols: 28,
    rows: 17,
    floorHex: 0x334155,
    floorAltHex: 0x2c3a4f,
    wallHex: 0x1e293b,
    wallTopHex: 0x0f172a,
    rugHex: 0x4f46e5,
    exitTile: { x: 14, y: 15 },
    spawnTile: { x: 14, y: 14 },
    stations: [
      // All 5 companies arranged systematically BEHIND the centered reception section!
      { id: "work-sephora", label: "SEPHORA", dateLabel: "Nov 2025 – Present", logoKey: "int_logo_sephora", prompt: "Press E · Sephora", tileX: 6, tileY: 5, color: "#f472b6", prop: "desk", action: { kind: "experience", key: "sephora" } },
      { id: "work-dashclicks", label: "DASHCLICKS", dateLabel: "Jan 2025 – Oct 2025", logoKey: "int_logo_dashclicks", prompt: "Press E · DashClicks", tileX: 14, tileY: 5, color: "#a78bfa", prop: "desk", action: { kind: "experience", key: "dashclicks" } },
      { id: "work-rplan", label: "RESOURCEPLAN", dateLabel: "Feb 2024 – Dec 2024", logoKey: "int_logo_resourceplan", prompt: "Press E · ResourcePlan", tileX: 22, tileY: 5, color: "#fb923c", prop: "desk", action: { kind: "experience", key: "resourceplan" } },
      { id: "work-zelta", label: "ZELTALABS", dateLabel: "Dec 2022 – Feb 2024", logoKey: "int_logo_zeltalabs", prompt: "Press E · ZeltaLabs (UnTrade)", tileX: 10, tileY: 8, color: "#34d399", prop: "desk", action: { kind: "experience", key: "zeltalabs" } },
      { id: "work-demons", label: "DEMONS", dateLabel: "Nov 2021 – Nov 2022", logoKey: "int_logo_demons", prompt: "Press E · DeMons", tileX: 18, tileY: 8, color: "#2dd4bf", prop: "desk", action: { kind: "experience", key: "demons" } },
      // Elevator right beside the centered reception zone!
      { id: "work-up", label: "ELEVATOR · F2", prompt: "Press E · Floor 2 Office", tileX: 24, tileY: 12, color: "#34d399", prop: "elevator", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      // Centered corporate reception desk section (with feature background wall drawn in InteriorScene!)
      { prop: "reception", tileX: 14, tileY: 12, solid: true },
      { prop: "sofa", tileX: 5, tileY: 13, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 13, solid: true },
      { prop: "lamp_floor", tileX: 21, tileY: 13, solid: true },
      { prop: "server", tileX: 2, tileY: 3, solid: true },
      { prop: "server", tileX: 25, tileY: 3, solid: true },
      { prop: "plant", tileX: 2, tileY: 14, solid: true },
      { prop: "plant", tileX: 25, tileY: 14, solid: true },
      { prop: "plant", tileX: 10, tileY: 12, solid: true },
      { prop: "plant", tileX: 18, tileY: 12, solid: true },
    ],
    npcs: [
      {
        id: "work-receptionist",
        name: "Receptionist",
        role: "Work HQ · Reception",
        tileX: 14,
        tileY: 11,
        color: "#f472b6",
        accent: "#fbbf24",
        facing: "down",
        greeting: "Welcome to Work HQ!",
        lines: ["All 5 companies are behind reception. Take the elevator on the right to see the office floor above."],
        linkedZoneId: "work",
      },
      {
        id: "work-visitor",
        name: "Visitor",
        role: "Lobby Lounge",
        tileX: 5,
        tileY: 12,
        color: "#94a3b8",
        accent: "#38bdf8",
        facing: "right",
        greeting: "Just waiting for a sync.",
        lines: ["Heading up to the conference room on Floor 2 in a minute."],
        linkedZoneId: "work",
      },
    ],
    upperFloor: {
      title: "Work HQ · Floor 2",
      subtitle: "Cabin, unique cubicles, conference room & pantry",
      stations: [
        { id: "work-down", label: "ELEVATOR · F1", prompt: "Press E · Lobby (F1)", tileX: 24, tileY: 12, color: "#38bdf8", prop: "elevator", action: { kind: "floor", targetFloor: 1 } },
      ],
      decor: [
        // NW: Private Manager Cabin
        { prop: "desk", tileX: 5, tileY: 5, solid: true },
        { prop: "cabinet", tileX: 2, tileY: 3, solid: true },
        { prop: "plant", tileX: 8, tileY: 3, solid: true },
        // Center: 2x2 Personalized Cubicle Bay (EVERY cubicle unique!)
        { prop: "cubicle_dev", tileX: 11, tileY: 8, solid: true },
        { prop: "cubicle_design", tileX: 15, tileY: 8, solid: true },
        { prop: "cubicle_ai", tileX: 11, tileY: 11, solid: true },
        { prop: "cubicle_qa", tileX: 15, tileY: 11, solid: true },
        // NE: Glass Conference Room with oval roundtable, TV & projector
        { prop: "round_table", tileX: 21, tileY: 6, solid: true },
        { prop: "plant", tileX: 25, tileY: 3, solid: true },
        // SW: Pantry & Coffee Machine corner + water cooler
        { prop: "coffee_machine", tileX: 4, tileY: 12, solid: true },
        { prop: "water_cooler", tileX: 2, tileY: 12, solid: true },
        { prop: "table", tileX: 7, tileY: 13, solid: true },
        // SE: Print / Utility alcove near elevator
        { prop: "printer", tileX: 22, tileY: 14, solid: true },
        { prop: "lamp_floor", tileX: 20, tileY: 12, solid: true },
        { prop: "plant", tileX: 2, tileY: 14, solid: true },
      ],
      npcs: [
        {
          id: "work-lead",
          name: "Lead",
          role: "Manager Cabin",
          tileX: 5,
          tileY: 6,
          color: "#a78bfa",
          accent: "#fbbf24",
          facing: "down",
          greeting: "Busy day on Floor 2.",
          lines: ["The team is in the conference room on the right, and coffee is brewing in the pantry."],
          linkedZoneId: "work",
        },
        {
          id: "work-dev-1",
          name: "Engineer",
          role: "Backend Cubicle",
          tileX: 11,
          tileY: 9,
          color: "#38bdf8",
          accent: "#34d399",
          facing: "up",
          greeting: "Shipping a release today.",
          lines: ["Just wrapping up an API fix before standup."],
          linkedZoneId: "work",
        },
        {
          id: "work-dev-2",
          name: "Designer",
          role: "Design Cubicle",
          tileX: 15,
          tileY: 9,
          color: "#f472b6",
          accent: "#fbbf24",
          facing: "up",
          greeting: "Tweaking layouts!",
          lines: ["Cleaning up the flow for the next sprint."],
          linkedZoneId: "work",
        },
        {
          id: "work-ai-1",
          name: "Researcher",
          role: "ML Cubicle",
          tileX: 11,
          tileY: 12,
          color: "#fbbf24",
          accent: "#a78bfa",
          facing: "up",
          greeting: "Testing eval runs.",
          lines: ["Checking retrieval latency on the new graph."],
          linkedZoneId: "work",
        },
        {
          id: "work-qa-1",
          name: "DevOps",
          role: "Infra Cubicle",
          tileX: 15,
          tileY: 12,
          color: "#22c55e",
          accent: "#fb923c",
          facing: "up",
          greeting: "Checks are green!",
          lines: ["Keeping deploys quiet and uptime steady."],
          linkedZoneId: "work",
        },
        {
          id: "work-conf-1",
          name: "Speaker",
          role: "Conference Room",
          tileX: 19,
          tileY: 6,
          color: "#34d399",
          accent: "#38bdf8",
          facing: "right",
          greeting: "Design review in progress.",
          lines: ["Walking through the sprint slides on the TV."],
          linkedZoneId: "work",
        },
        {
          id: "work-conf-2",
          name: "PM",
          role: "Conference Room",
          tileX: 22,
          tileY: 5,
          color: "#fb923c",
          accent: "#fef08a",
          facing: "down",
          greeting: "Taking meeting notes.",
          lines: ["Two quick action items left on the board."],
          linkedZoneId: "work",
        },
        {
          id: "work-conf-3",
          name: "Architect",
          role: "Conference Room",
          tileX: 22,
          tileY: 7,
          color: "#94a3b8",
          accent: "#38bdf8",
          facing: "up",
          greeting: "Solid plan.",
          lines: ["Just aligning on queue retries before we ship."],
          linkedZoneId: "work",
        },
        {
          id: "work-coffee",
          name: "Break",
          role: "Coffee Pantry",
          tileX: 4,
          tileY: 13,
          color: "#fbbf24",
          accent: "#fb923c",
          facing: "up",
          greeting: "Fresh espresso!",
          lines: ["Best spot in the office between calls."],
          linkedZoneId: "work",
        },
      ],
    },
  },
  skills: {
    id: "skills",
    title: "Skills · Floor 1",
    subtitle: "Take the elevator up to see all skills listed",
    theme: "cyber",
    accent: "#38bdf8",
    cols: 28,
    rows: 17,
    floorHex: 0x1b2638,
    floorAltHex: 0x223047,
    wallHex: 0x0f172a,
    wallTopHex: 0x020617,
    rugHex: 0x0369a1,
    exitTile: { x: 14, y: 15 },
    spawnTile: { x: 14, y: 13 },
    stations: [
      { id: "sk-lang", label: "LANGUAGES", prompt: "Press E · TS / JS / Python", tileX: 6, tileY: 6, color: "#f59e0b", prop: "screen", action: { kind: "skill", categoryId: "languages" } },
      { id: "sk-stack", label: "FULLSTACK", prompt: "Press E · React / Node", tileX: 11, tileY: 6, color: "#38bdf8", prop: "screen", action: { kind: "skill", categoryId: "fullstack" } },
      { id: "sk-ai", label: "AI & AGENTS", prompt: "Press E · RAG / MCP / LangGraph", tileX: 16, tileY: 6, color: "#a78bfa", prop: "screen", action: { kind: "skill", categoryId: "ai-arch" } },
      { id: "sk-cloud", label: "DATA & CLOUD", prompt: "Press E · DBs / Docker / AWS", tileX: 21, tileY: 6, color: "#34d399", prop: "screen", action: { kind: "skill", categoryId: "devops" } },
      { id: "sk-up", label: "ELEVATOR · F2 (ALL SKILLS)", prompt: "Press E · Open Full Skills View", tileX: 24, tileY: 11, color: "#38bdf8", prop: "elevator", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "server", tileX: 2, tileY: 3, solid: true },
      { prop: "server", tileX: 25, tileY: 3, solid: true },
      { prop: "cabinet", tileX: 2, tileY: 9, solid: true },
      { prop: "lamp_floor", tileX: 4, tileY: 12, solid: true },
      { prop: "sofa", tileX: 8, tileY: 11, solid: true },
      { prop: "table", tileX: 10, tileY: 11, solid: true },
      { prop: "meeting_table", tileX: 17, tileY: 11, solid: true },
      { prop: "plant", tileX: 2, tileY: 14, solid: true },
      { prop: "plant", tileX: 25, tileY: 14, solid: true },
    ],
    npcs: [
      {
        id: "skills-architect",
        name: "Guide",
        role: "Skills Lab",
        tileX: 14,
        tileY: 9,
        color: "#38bdf8",
        accent: "#34d399",
        greeting: "Looking for the full stack?",
        lines: ["Ride the elevator on the right to open the full Floor 2 skills window."],
        linkedZoneId: "skills",
      },
    ],
    upperFloor: {
      title: "Skills · Floor 2",
      subtitle: "Comprehensive skills list",
      stations: [
        { id: "sk-down", label: "ELEVATOR · F1", prompt: "Press E · Floor 1", tileX: 24, tileY: 11, color: "#38bdf8", prop: "elevator", action: { kind: "floor", targetFloor: 1 } },
      ],
      decor: [],
      npcs: [],
    },
  },
  projects: {
    id: "projects",
    title: "Projects Studio · Floor 1",
    subtitle: "Curated gallery & engineering builds",
    theme: "gallery",
    accent: "#f472b6",
    cols: 26,
    rows: 16,
    floorHex: 0x1e2533,
    floorAltHex: 0x181f2c,
    wallHex: 0x0f172a,
    wallTopHex: 0x020617,
    rugHex: 0x0284c7,
    exitTile: { x: 13, y: 14 },
    spawnTile: { x: 13, y: 12 },
    stations: [
      { id: "proj-city", label: "WALKABLE PORTFOLIO", prompt: "Press E · View Project", tileX: 6, tileY: 6, color: "#38bdf8", prop: "screen", action: { kind: "project", projectId: "ketan-city-world" } },
      { id: "proj-jira", label: "BUG TRIAGE FLOW", prompt: "Press E · View Project", tileX: 13, tileY: 6, color: "#f472b6", prop: "screen", action: { kind: "project", projectId: "agent-triage-blueprint" } },
      { id: "proj-rag", label: "DOCS SYNC PIPELINE", prompt: "Press E · View Project", tileX: 20, tileY: 6, color: "#a78bfa", prop: "screen", action: { kind: "project", projectId: "rag-docs-sync" } },
      { id: "proj-voice", label: "VOICE CALL ROUTER", prompt: "Press E · View Project", tileX: 8, tileY: 10, color: "#fb923c", prop: "desk", action: { kind: "project", projectId: "voice-ai-sandbox" } },
      { id: "proj-all", label: "FULL GALLERY", prompt: "Press E · All Projects", tileX: 18, tileY: 10, color: "#10b981", prop: "trophy", action: { kind: "all_projects" } },
    ],
    decor: [
      { prop: "server", tileX: 2, tileY: 3, solid: true },
      { prop: "server", tileX: 23, tileY: 3, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 9, solid: true },
      { prop: "lamp_floor", tileX: 22, tileY: 9, solid: true },
      { prop: "cabinet", tileX: 3, tileY: 12, solid: true },
      { prop: "cabinet", tileX: 22, tileY: 12, solid: true },
      { prop: "plant", tileX: 2, tileY: 13, solid: true },
      { prop: "plant", tileX: 23, tileY: 13, solid: true },
    ],
    npcs: [
      {
        id: "proj-curator",
        name: "Curator",
        role: "Projects Studio",
        tileX: 13,
        tileY: 9,
        color: "#f472b6",
        accent: "#fbbf24",
        greeting: "Welcome to the gallery.",
        lines: ["Every podium opens a clean breakdown, stack, and link."],
        linkedZoneId: "projects",
      },
    ],
  },
  arcade: {
    id: "arcade",
    title: "Arcade Hall",
    subtitle: "5 classic machines — free play, high scores saved",
    theme: "arcade",
    accent: "#ec4899",
    cols: 26,
    rows: 16,
    floorHex: 0x1a153a,
    floorAltHex: 0x221a4d,
    wallHex: 0x2c0e3d,
    wallTopHex: 0x0f0720,
    rugHex: 0xec4899,
    exitTile: { x: 13, y: 14 },
    spawnTile: { x: 13, y: 12 },
    stations: [
      { id: "arc-snake", label: "SNAKE", dateLabel: "Classic grid", prompt: "Press E · Play Snake", tileX: 4, tileY: 5, color: "#34d399", prop: "arcade_cab", action: { kind: "arcade", tab: "snake" } },
      { id: "arc-match", label: "MEMORY MATCH", dateLabel: "Pair cards", prompt: "Press E · Play Memory Match", tileX: 9, tileY: 5, color: "#f472b6", prop: "arcade_cab", action: { kind: "arcade", tab: "match" } },
      { id: "arc-shooter", label: "SPACE SHOOTER", dateLabel: "Arrow / WASD", prompt: "Press E · Play Space Shooter", tileX: 13, tileY: 5, color: "#5df0ff", prop: "arcade_cab", action: { kind: "arcade", tab: "shooter" } },
      { id: "arc-flapper", label: "FLAPPER", dateLabel: "Space / Tap", prompt: "Press E · Play Flapper", tileX: 17, tileY: 5, color: "#c084fc", prop: "arcade_cab", action: { kind: "arcade", tab: "flapper" } },
      { id: "arc-platformer", label: "PLATFORMER", dateLabel: "Collect & stomp", prompt: "Press E · Play Platformer", tileX: 22, tileY: 5, color: "#fb923c", prop: "arcade_cab", action: { kind: "arcade", tab: "platformer" } },
      { id: "arc-all", label: "PRIZE COUNTER", prompt: "Press E · All 5 Games", tileX: 13, tileY: 10, color: "#fbbf24", prop: "trophy", action: { kind: "arcade" } },
    ],
    decor: [
      { prop: "table", tileX: 6, tileY: 9, solid: true },
      { prop: "table", tileX: 19, tileY: 9, solid: true },
      { prop: "sofa", tileX: 4, tileY: 11, solid: true },
      { prop: "sofa", tileX: 8, tileY: 11, solid: true },
      { prop: "sofa", tileX: 17, tileY: 11, solid: true },
      { prop: "sofa", tileX: 21, tileY: 11, solid: true },
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 23, tileY: 3, solid: true },
    ],
    npcs: [
      {
        id: "arcade-insider",
        name: "Arcade Host",
        role: "Free Play",
        tileX: 9,
        tileY: 9,
        color: "#ec4899",
        accent: "#34d399",
        greeting: "Free play — no coins needed!",
        lines: ["Pick any machine along the north wall: Snake, Memory Match, Space Shooter, Flapper, or Platformer."],
        linkedZoneId: "arcade",
      },
    ],
  },
  education: {
    id: "education",
    title: "Education · Floor 1",
    subtitle: "Schools, college & elevator to the Library",
    theme: "library",
    accent: "#ef4444",
    cols: 26,
    rows: 16,
    floorHex: 0xdcc6a8,
    floorAltHex: 0xd1b997,
    wallHex: 0x7f1d1d,
    wallTopHex: 0x450a0a,
    rugHex: 0x991b1b,
    exitTile: { x: 13, y: 14 },
    spawnTile: { x: 13, y: 12 },
    stations: [
      { id: "edu-10", label: "HIND ZINC SCHOOL", dateLabel: "Class 10 · Chittorgarh", prompt: "Press E · Education Timeline", tileX: 5, tileY: 6, color: "#fbbf24", prop: "school_board", action: { kind: "education" } },
      { id: "edu-12", label: "SHIV JYOTI SCHOOL", dateLabel: "Class 12 · Kota", prompt: "Press E · Education Timeline", tileX: 13, tileY: 6, color: "#f97316", prop: "school_board", action: { kind: "education" } },
      { id: "edu-btech", label: "LNMIIT JAIPUR", dateLabel: "B.Tech CCE · 2019–2023", prompt: "Press E · Degree Info", tileX: 20, tileY: 6, color: "#ef4444", prop: "trophy", action: { kind: "education" } },
      { id: "edu-up", label: "ELEVATOR · LIBRARY", prompt: "Press E · Floor 2 Library", tileX: 22, tileY: 11, color: "#fbbf24", prop: "elevator", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "shelf", tileX: 2, tileY: 2, solid: true },
      { prop: "shelf", tileX: 5, tileY: 2, solid: true },
      { prop: "shelf", tileX: 20, tileY: 2, solid: true },
      { prop: "book_table", tileX: 7, tileY: 10, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 10, solid: true },
      { prop: "sofa", tileX: 4, tileY: 12, solid: true },
      { prop: "plant", tileX: 2, tileY: 13, solid: true },
      { prop: "plant", tileX: 23, tileY: 3, solid: true },
    ],
    npcs: [
      {
        id: "edu-guide",
        name: "Alumni",
        role: "Campus Hall",
        tileX: 15,
        tileY: 10,
        color: "#ef4444",
        accent: "#fbbf24",
        greeting: "Hind Zinc → Shiv Jyoti → LNMIIT.",
        lines: ["Take the elevator on the right to visit the quiet Library on Floor 2."],
        linkedZoneId: "education",
      },
    ],
    upperFloor: {
      title: "Library · Floor 2",
      subtitle: "Reading hall & study tables",
      stations: [
        { id: "edu-down", label: "ELEVATOR · F1", prompt: "Press E · Campus Hall (F1)", tileX: 22, tileY: 11, color: "#38bdf8", prop: "elevator", action: { kind: "floor", targetFloor: 1 } },
      ],
      decor: [
        { prop: "shelf", tileX: 2, tileY: 2, solid: true },
        { prop: "shelf", tileX: 5, tileY: 2, solid: true },
        { prop: "shelf", tileX: 20, tileY: 2, solid: true },
        { prop: "shelf", tileX: 23, tileY: 2, solid: true },
        { prop: "book_table", tileX: 7, tileY: 6, solid: true },
        { prop: "book_table", tileX: 16, tileY: 6, solid: true },
        { prop: "book_table", tileX: 7, tileY: 11, solid: true },
        { prop: "book_table", tileX: 16, tileY: 11, solid: true },
        { prop: "lamp_floor", tileX: 2, tileY: 8, solid: true },
        { prop: "lamp_floor", tileX: 23, tileY: 7, solid: true },
        { prop: "plant", tileX: 2, tileY: 13, solid: true },
      ],
      npcs: [
        {
          id: "lib-reader-1",
          name: "Reader",
          role: "Library",
          tileX: 4,
          tileY: 6,
          color: "#0ea5e9",
          accent: "#fbbf24",
          facing: "right",
          greeting: "Shh… good reading spot.",
          lines: ["Working through system design notes."],
          linkedZoneId: "education",
        },
        {
          id: "lib-reader-2",
          name: "Student",
          role: "Library",
          tileX: 19,
          tileY: 6,
          color: "#10b981",
          accent: "#fef08a",
          facing: "left",
          greeting: "Quiet afternoon in here.",
          lines: ["The shelves along the north wall have everything."],
          linkedZoneId: "education",
        },
        {
          id: "lib-reader-3",
          name: "Researcher",
          role: "Library",
          tileX: 4,
          tileY: 11,
          color: "#a78bfa",
          accent: "#f472b6",
          facing: "right",
          greeting: "Just finishing a chapter.",
          lines: ["Take the elevator anytime to return to Floor 1."],
          linkedZoneId: "education",
        },
      ],
    },
  },
  hobbies: {
    id: "hobbies",
    title: "Hobbies Lounge",
    subtitle: "Music, cricket, chai, mountains, PlayStation & anime/sci-fi",
    theme: "lounge",
    accent: "#f97316",
    cols: 26,
    rows: 16,
    floorHex: 0x3b2a1e,
    floorAltHex: 0x332419,
    wallHex: 0x451a03,
    wallTopHex: 0x240c02,
    rugHex: 0xea580c,
    exitTile: { x: 13, y: 14 },
    spawnTile: { x: 13, y: 12 },
    stations: [
      // Systematic 6-zone Sports, Music & Culture Lounge!
      { id: "hob-music", label: "MUSIC", dateLabel: "Hip-Hop · Rock · Indie", prompt: "Press E · Hobbies", tileX: 5, tileY: 5, color: "#f43f5e", prop: "vinyl_turntable", action: { kind: "hobbies" } },
      { id: "hob-chai", label: "MASALA CHAI", dateLabel: "Speed boost!", prompt: "Press E · Grab Chai", tileX: 13, tileY: 5, color: "#fbbf24", prop: "bar", action: { kind: "chai" } },
      { id: "hob-cricket", label: "CRICKET ZONE", dateLabel: "Player & fan", prompt: "Press E · Hobbies", tileX: 21, tileY: 5, color: "#22c55e", prop: "cricket_corner", action: { kind: "hobbies" } },
      { id: "hob-travel", label: "MOUNTAINS", dateLabel: "Travel & peaks", prompt: "Press E · Hobbies", tileX: 5, tileY: 10, color: "#38bdf8", prop: "mountain_poster", action: { kind: "hobbies" } },
      { id: "hob-ps", label: "PLAYSTATION", dateLabel: "Console gaming", prompt: "Press E · Play Arcade", tileX: 13, tileY: 9, color: "#60a5fa", prop: "ps_station", action: { kind: "arcade" } },
      { id: "hob-movies", label: "ANIME & SCI-FI", dateLabel: "Movies zone", prompt: "Press E · Fun Facts", tileX: 21, tileY: 10, color: "#ec4899", prop: "cinema_screen", action: { kind: "funfacts" } },
    ],
    decor: [
      { prop: "sofa", tileX: 13, tileY: 11, solid: true },
      { prop: "lamp_floor", tileX: 2, tileY: 5, solid: true },
      { prop: "lamp_floor", tileX: 23, tileY: 5, solid: true },
      { prop: "plant", tileX: 2, tileY: 13, solid: true },
      { prop: "plant", tileX: 23, tileY: 13, solid: true },
    ],
    npcs: [
      {
        id: "chai-host-inside",
        name: "Host",
        role: "Lounge",
        tileX: 10,
        tileY: 7,
        color: "#fbbf24",
        accent: "#fb923c",
        greeting: "Help yourself to chai!",
        lines: ["Music, cricket, mountains, PlayStation, and anime/sci-fi each have their own corner."],
        linkedZoneId: "hobbies",
      },
    ],
  },
  contact: {
    id: "contact",
    title: "Contact Cafe",
    subtitle: "Grab a coffee & send a message",
    theme: "concierge",
    accent: "#10b981",
    cols: 26,
    rows: 16,
    floorHex: 0xdcc4a6,
    floorAltHex: 0xd2b796,
    wallHex: 0x064e3b,
    wallTopHex: 0x022c22,
    rugHex: 0x059669,
    exitTile: { x: 13, y: 14 },
    spawnTile: { x: 13, y: 12 },
    stations: [
      { id: "cnt-form", label: "ORDER / MESSAGE", dateLabel: "Consulting & freelance", prompt: "Press E · Contact Form", tileX: 13, tileY: 6, color: "#10b981", prop: "cafe_counter", action: { kind: "contact" } },
      { id: "cnt-cv", label: "RESUME / CV", prompt: "Press E · Download CV", tileX: 21, tileY: 6, color: "#38bdf8", prop: "screen", action: { kind: "cv" } },
      { id: "cnt-chai", label: "ESPRESSO", prompt: "Press E · Speed Boost", tileX: 5, tileY: 6, color: "#fbbf24", prop: "bar", action: { kind: "chai" } },
    ],
    decor: [
      // 4 completely unique third-wave coffee shop tables + condiment stand!
      { prop: "cafe_laptop", tileX: 5, tileY: 10, solid: true },
      { prop: "cafe_sketch", tileX: 9, tileY: 10, solid: true },
      { prop: "cafe_pair", tileX: 17, tileY: 10, solid: true },
      { prop: "cafe_reader", tileX: 21, tileY: 10, solid: true },
      { prop: "condiment_stand", tileX: 3, tileY: 12, solid: true },
      { prop: "lamp_floor", tileX: 2, tileY: 8, solid: true },
      { prop: "lamp_floor", tileX: 23, tileY: 8, solid: true },
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 23, tileY: 3, solid: true },
      { prop: "plant", tileX: 2, tileY: 13, solid: true },
      { prop: "plant", tileX: 23, tileY: 13, solid: true },
    ],
    npcs: [
      {
        id: "contact-barista",
        name: "Barista",
        role: "Cashier / Counter",
        tileX: 13,
        tileY: 5,
        color: "#10b981",
        accent: "#fbbf24",
        facing: "down",
        greeting: "Welcome in! What can I get you?",
        lines: ["Use the counter to send Ketan a message for consulting or freelance work."],
        linkedZoneId: "contact",
      },
      {
        id: "cafe-waiter",
        name: "Server",
        role: "Floor Service",
        tileX: 15,
        tileY: 7,
        color: "#84cc16",
        accent: "#fef9c3",
        facing: "right",
        greeting: "Fresh pour-over incoming!",
        lines: ["Feel free to grab a window table or head right for Ketan's CV."],
        linkedZoneId: "contact",
      },
      {
        id: "cafe-worker-1",
        name: "Dev",
        role: "Window Table",
        tileX: 5,
        tileY: 11,
        color: "#38bdf8",
        accent: "#fef08a",
        facing: "up",
        greeting: "Great Wi-Fi here.",
        lines: ["Good spot to ship a side project."],
        linkedZoneId: "contact",
      },
      {
        id: "cafe-worker-2",
        name: "Designer",
        role: "Creative Table",
        tileX: 9,
        tileY: 11,
        color: "#d97706",
        accent: "#fef3c7",
        facing: "up",
        greeting: "Sketching near the light.",
        lines: ["Love the morning sun through these north windows."],
        linkedZoneId: "contact",
      },
      {
        id: "cafe-guest-1",
        name: "Friend A",
        role: "Catch-Up Table",
        tileX: 16,
        tileY: 11,
        color: "#e11d48",
        accent: "#fef08a",
        facing: "right",
        greeting: "Have you tried the chai?",
        lines: ["Best cup in town — and check out the Hobbies Lounge too."],
        linkedZoneId: "contact",
      },
      {
        id: "cafe-guest-2",
        name: "Friend B",
        role: "Catch-Up Table",
        tileX: 18,
        tileY: 11,
        color: "#be123c",
        accent: "#fbbf24",
        facing: "left",
        greeting: "Second cup already!",
        lines: ["Ketan's CV is pinned right behind us on the kiosk."],
        linkedZoneId: "contact",
      },
      {
        id: "cafe-reader",
        name: "Reader",
        role: "Quiet Corner",
        tileX: 21,
        tileY: 11,
        color: "#b45309",
        accent: "#fef3c7",
        facing: "up",
        greeting: "Quiet corner, good espresso.",
        lines: ["Nice place to read a few chapters."],
        linkedZoneId: "contact",
      },
    ],
  },
};

// Additional occupants use clear aisle or seating tiles in the existing blueprints.
type ExtraPerson = [string,string,string,number,number,string,string,"up"|"down"|"left"|"right",string];
const extraPeople: Partial<Record<ZoneId, Partial<Record<1|2,ExtraPerson[]>>>> = {
  hub: {
    1: [
      ["about-reader","Reader","Reading nook",6,11,"#7c9bba","#e6bd70","up","The reading nook is a good place to browse."],
      ["about-visitor","Visitor","Bio display",8,7,"#ab806e","#8dcbd2","up","I'm looking through the introduction."],
    ],
    2: [
      ["facts-reader","Reader","Facts display",9,7,"#798bb5","#edb96c","up","I'm reading the notes on this display."],
      ["about-guest","Guest","Conversation seating",11,10,"#a56d8b","#79b9aa","left","The contact station is just north of here."],
    ],
  },
  work: { 1: [
    ["work-display-reader","Visitor","Company displays",11,7,"#698bb1","#d9ae68","up","I'm comparing the company timelines."],
    ["work-lobby-guide","Coordinator","Lobby",20,11,"#9e729e","#88b6a0","down","The office floor is up the elevator on the right."],
  ] },
  skills: { 1: [
    ["skills-reader","Developer","Language terminal",6,7,"#438fa6","#e0b662","up","I'm reviewing the language categories."],
    ["skills-analyst","Analyst","AI terminal",16,7,"#a479ad","#7ac2a3","up","I'm tracing the agent diagram."],
  ] },
  projects: { 1: [
    ["proj-reviewer","Reviewer","Docs exhibit",20,8,"#7f8fb4","#e1ae6d","up","I'm checking the document flow."],
    ["proj-builder","Builder","Studio table",8,11,"#5b9b8b","#c77e9c","up","I'm reviewing the voice routing notes."],
  ] },
  arcade: { 1: [
    ["arcade-snake-player","Player","Snake cabinet",4,6,"#4f9b81","#e8b961","up","I'm planning the next turn."],
    ["arcade-shooter-player","Player","Shooter cabinet",13,6,"#5d85bb","#e387a0","up","I'm lining up the next shot."],
    ["arcade-platform-player","Player","Platformer cabinet",22,6,"#b87854","#91b8da","up","I'm timing the next jump."],
  ] },
  education: {
    1: [["edu-student","Student","Campus displays",12,8,"#7e91b3","#e2ae6d","up","I'm reading the school timeline."]],
    2: [["lib-notes","Student","Study table",16,12,"#729b81","#dca373","up","I'm writing a summary of the chapter."]],
  },
  hobbies: { 1: [
    ["hob-listener","Listener","Music corner",5,6,"#a574a6","#e2ab68","up","I'm choosing a record."],
    ["hob-player","Player","Gaming corner",13,10,"#607fae","#e78296","up","I'm practicing a game on the console."],
    ["hob-film","Viewer","Cinema corner",21,11,"#a7835d","#83c6b3","up","I'm watching the screening."],
  ] },
};
for (const [zone,floors] of Object.entries(extraPeople)) {
  const bp=INTERIORS[zone as ZoneId];
  for (const [floor,entries] of Object.entries(floors)) {
    const target=floor==="2"?bp.upperFloor:bp;
    if (!target || !entries) continue;
    for (const [id,name,role,tileX,tileY,color,accent,facing,greeting] of entries) {
      target.npcs.push({id,name,role,tileX,tileY,color,accent,facing,greeting,
        lines:[greeting],linkedZoneId:zone as ZoneId});
    }
  }
}
