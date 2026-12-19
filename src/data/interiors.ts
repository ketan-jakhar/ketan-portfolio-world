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
  | { kind: "arcade"; tab?: "snake" | "bricks" | "match" }
  | { kind: "about" }
  | { kind: "education" }
  | { kind: "hobbies" }
  | { kind: "funfacts" }
  | { kind: "contact" }
  | { kind: "cv" }
  | { kind: "chai" }
  | { kind: "floor"; targetFloor: 1 | 2 };

export interface InteriorStation {
  id: string;
  label: string;
  prompt: string;
  tileX: number;
  tileY: number;
  color: string;
  prop: "desk" | "screen" | "trophy" | "bar" | "shelf" | "stairs_up" | "stairs_down" | "arcade_cab";
  action: StationAction;
}

export interface InteriorDecor {
  prop: "plant" | "sofa" | "shelf" | "desk" | "server" | "table" | "meeting_table" | "lamp_floor" | "cabinet" | "arcade_cab";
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
    subtitle: "Background, CV, and stairs to the mezzanine",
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
      { id: "about-up", label: "STAIRS · F2", prompt: "Press E · Go to Floor 2", tileX: 19, tileY: 5, color: "#fbbf24", prop: "stairs_up", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 21, tileY: 3, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 9, solid: true },
      { prop: "table", tileX: 6, tileY: 8, solid: true },
      { prop: "sofa", tileX: 5, tileY: 10, solid: true },
      { prop: "sofa", tileX: 8, tileY: 10, solid: true },
      { prop: "cabinet", tileX: 16, tileY: 12, solid: true },
      { prop: "lamp_floor", tileX: 20, tileY: 11, solid: true },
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
        tileX: 14,
        tileY: 9,
        color: "#38bdf8",
        accent: "#fbbf24",
        greeting: "Hi there!",
        lines: [
          "The desk has a short bio and résumé. Head up the stairs for a few quick facts.",
        ],
        linkedZoneId: "hub",
      },
    ],
    upperFloor: {
      title: "About Me · Floor 2 (Mezzanine)",
      subtitle: "Fun facts, direct contact & cozy rooftop loft",
      stations: [
        { id: "about-down", label: "STAIRS · F1", prompt: "Press E · Go to Floor 1", tileX: 5, tileY: 5, color: "#38bdf8", prop: "stairs_down", action: { kind: "floor", targetFloor: 1 } },
        { id: "about-facts", label: "FUN FACTS", prompt: "Press E · Fun Facts", tileX: 12, tileY: 5, color: "#f59e0b", prop: "trophy", action: { kind: "funfacts" } },
        { id: "about-contact", label: "SAY HI", prompt: "Press E · Contact", tileX: 18, tileY: 7, color: "#f472b6", prop: "bar", action: { kind: "contact" } },
      ],
      decor: [
        { prop: "plant", tileX: 2, tileY: 3, solid: true },
        { prop: "plant", tileX: 21, tileY: 3, solid: true },
        { prop: "lamp_floor", tileX: 3, tileY: 9, solid: true },
        { prop: "lamp_floor", tileX: 20, tileY: 10, solid: true },
        { prop: "table", tileX: 12, tileY: 10, solid: true },
        { prop: "sofa", tileX: 9, tileY: 10, solid: true },
        { prop: "sofa", tileX: 15, tileY: 10, solid: true },
        { prop: "cabinet", tileX: 18, tileY: 12, solid: true },
        { prop: "shelf", tileX: 18, tileY: 2, solid: true },
      ],
      npcs: [],
    },
  },
  work: {
    id: "work",
    title: "Work · Floor 1",
    subtitle: "Recent teams · Walk up the stairs for earlier work",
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
    spawnTile: { x: 14, y: 13 },
    stations: [
      { id: "work-sephora", label: "SEPHORA (NOW)", prompt: "Press E · Sephora AI", tileX: 6, tileY: 6, color: "#f472b6", prop: "desk", action: { kind: "experience", key: "sephora" } },
      { id: "work-dashclicks", label: "DASHCLICKS", prompt: "Press E · DashClicks (Prev)", tileX: 14, tileY: 6, color: "#a78bfa", prop: "desk", action: { kind: "experience", key: "dashclicks" } },
      { id: "work-rplan", label: "RESOURCEPLAN", prompt: "Press E · ResourcePlan", tileX: 22, tileY: 6, color: "#fb923c", prop: "desk", action: { kind: "experience", key: "resourceplan" } },
      { id: "work-up", label: "STAIRS · F2", prompt: "Press E · Earlier Roles (F2)", tileX: 23, tileY: 12, color: "#34d399", prop: "stairs_up", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "server", tileX: 2, tileY: 3, solid: true },
      { prop: "server", tileX: 25, tileY: 3, solid: true },
      { prop: "cabinet", tileX: 3, tileY: 8, solid: true },
      { prop: "lamp_floor", tileX: 4, tileY: 12, solid: true },
      { prop: "meeting_table", tileX: 19, tileY: 10, solid: true },
      { prop: "plant", tileX: 2, tileY: 14, solid: true },
      { prop: "sofa", tileX: 8, tileY: 12, solid: true },
      { prop: "sofa", tileX: 11, tileY: 12, solid: true },
      { prop: "table", tileX: 9, tileY: 10, solid: true },
      { prop: "plant", tileX: 9, tileY: 3, solid: true },
      { prop: "plant", tileX: 18, tileY: 3, solid: true },
    ],
    npcs: [
      {
        id: "work-eng-lead",
        name: "Lead",
        role: "Work · Floor 1",
        tileX: 14,
        tileY: 10,
        color: "#f472b6",
        accent: "#38bdf8",
        greeting: "Recent roles are on this floor.",
        lines: [
          "Check any desk for Sephora, DashClicks, or ResourcePlan. Earlier roles are up the stairs.",
        ],
        linkedZoneId: "work",
      },
    ],
    upperFloor: {
      title: "Work · Floor 2",
      subtitle: "Earlier backend work (2021–2024)",
      stations: [
        { id: "work-zelta", label: "ZELTALABS", prompt: "Press E · ZeltaLabs (UnTrade)", tileX: 9, tileY: 6, color: "#34d399", prop: "desk", action: { kind: "experience", key: "zeltalabs" } },
        { id: "work-demons", label: "DEMONS", prompt: "Press E · DeMons Web3", tileX: 19, tileY: 6, color: "#2dd4bf", prop: "desk", action: { kind: "experience", key: "demons" } },
        { id: "work-down", label: "STAIRS · F1", prompt: "Press E · Latest Roles (F1)", tileX: 5, tileY: 12, color: "#38bdf8", prop: "stairs_down", action: { kind: "floor", targetFloor: 1 } },
      ],
      decor: [
        { prop: "server", tileX: 2, tileY: 3, solid: true },
        { prop: "server", tileX: 25, tileY: 3, solid: true },
        { prop: "cabinet", tileX: 3, tileY: 8, solid: true },
        { prop: "lamp_floor", tileX: 4, tileY: 10, solid: true },
        { prop: "lamp_floor", tileX: 24, tileY: 12, solid: true },
        { prop: "meeting_table", tileX: 20, tileY: 10, solid: true },
        { prop: "plant", tileX: 25, tileY: 14, solid: true },
        { prop: "sofa", tileX: 11, tileY: 12, solid: true },
        { prop: "sofa", tileX: 14, tileY: 12, solid: true },
      ],
      npcs: [
        {
          id: "work-qa-agent",
          name: "Archive Bot",
          role: "Work HQ · F2",
          tileX: 14,
          tileY: 7,
          color: "#a78bfa",
          accent: "#fbbf24",
          greeting: "Earlier engineering roles.",
          lines: [
            "Desks here cover ZeltaLabs (UnTrade) and DeMons.",
          ],
          linkedZoneId: "work",
        },
      ],
    },
  },
  skills: {
    id: "skills",
    title: "Skills · Floor 1",
    subtitle: "Languages, web, and automation tools",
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
      { id: "sk-lang", label: "LANGUAGES", prompt: "Press E · TS/JS/Py", tileX: 5, tileY: 6, color: "#f59e0b", prop: "screen", action: { kind: "skill", categoryId: "languages" } },
      { id: "sk-stack", label: "FULLSTACK", prompt: "Press E · React/Node", tileX: 10, tileY: 6, color: "#38bdf8", prop: "screen", action: { kind: "skill", categoryId: "fullstack" } },
      { id: "sk-ai", label: "AI ARCH", prompt: "Press E · RAG/MCP", tileX: 15, tileY: 6, color: "#a78bfa", prop: "screen", action: { kind: "skill", categoryId: "ai-arch" } },
      { id: "sk-fw", label: "AGENTS", prompt: "Press E · LangGraph", tileX: 20, tileY: 6, color: "#c084fc", prop: "screen", action: { kind: "skill", categoryId: "ai-fw" } },
      { id: "sk-tools", label: "AI TOOLS", prompt: "Press E · Dev Tools", tileX: 24, tileY: 6, color: "#f472b6", prop: "screen", action: { kind: "skill", categoryId: "ai-tools" } },
      { id: "sk-all", label: "ALL 9 SKILLS", prompt: "Press E · Full Matrix", tileX: 14, tileY: 11, color: "#fbbf24", prop: "trophy", action: { kind: "all_skills" } },
      { id: "sk-up", label: "STAIRS · F2", prompt: "Press E · Data & Cloud (F2)", tileX: 23, tileY: 12, color: "#34d399", prop: "stairs_up", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "server", tileX: 2, tileY: 3, solid: true },
      { prop: "server", tileX: 2, tileY: 8, solid: true },
      { prop: "cabinet", tileX: 25, tileY: 9, solid: true },
      { prop: "lamp_floor", tileX: 4, tileY: 11, solid: true },
      { prop: "lamp_floor", tileX: 25, tileY: 11, solid: true },
      { prop: "sofa", tileX: 6, tileY: 13, solid: true },
      { prop: "table", tileX: 9, tileY: 13, solid: true },
      { prop: "meeting_table", tileX: 19, tileY: 13, solid: true },
      { prop: "plant", tileX: 2, tileY: 14, solid: true },
      { prop: "plant", tileX: 25, tileY: 14, solid: true },
    ],
    npcs: [
      {
        id: "skills-architect",
        name: "Architect",
        role: "Skills Lab · F1",
        tileX: 9,
        tileY: 10,
        color: "#38bdf8",
        accent: "#34d399",
        greeting: "Browse by topic.",
        lines: [
          "Data, cloud, messaging, and Web3 are upstairs.",
        ],
        linkedZoneId: "skills",
      },
    ],
    upperFloor: {
      title: "Skills · Floor 2",
      subtitle: "Data, cloud, messaging, and Web3",
      stations: [
        { id: "sk-db", label: "DATA/VECTORS", prompt: "Press E · DBs & Vec", tileX: 6, tileY: 6, color: "#34d399", prop: "screen", action: { kind: "skill", categoryId: "db" } },
        { id: "sk-cloud", label: "CLOUD/DEVOPS", prompt: "Press E · Docker/AWS", tileX: 12, tileY: 6, color: "#60a5fa", prop: "screen", action: { kind: "skill", categoryId: "devops" } },
        { id: "sk-events", label: "MESSAGING", prompt: "Press E · Kafka", tileX: 18, tileY: 6, color: "#fb923c", prop: "screen", action: { kind: "skill", categoryId: "messaging" } },
        { id: "sk-web3", label: "WEB3", prompt: "Press E · Ethers/Tron", tileX: 23, tileY: 6, color: "#2dd4bf", prop: "screen", action: { kind: "skill", categoryId: "web3" } },
        { id: "sk-down", label: "STAIRS · F1", prompt: "Press E · AI & Core (F1)", tileX: 5, tileY: 12, color: "#38bdf8", prop: "stairs_down", action: { kind: "floor", targetFloor: 1 } },
      ],
      decor: [
        { prop: "server", tileX: 2, tileY: 3, solid: true },
        { prop: "server", tileX: 25, tileY: 3, solid: true },
        { prop: "cabinet", tileX: 25, tileY: 9, solid: true },
        { prop: "lamp_floor", tileX: 4, tileY: 9, solid: true },
        { prop: "lamp_floor", tileX: 24, tileY: 12, solid: true },
        { prop: "meeting_table", tileX: 14, tileY: 10, solid: true },
        { prop: "sofa", tileX: 11, tileY: 13, solid: true },
        { prop: "sofa", tileX: 17, tileY: 13, solid: true },
        { prop: "plant", tileX: 25, tileY: 14, solid: true },
      ],
      npcs: [],
    },
  },
  projects: {
    id: "projects",
    title: "Projects · Floor 1",
    subtitle: "Selected builds · More upstairs",
    theme: "gallery",
    accent: "#f472b6",
    cols: 26,
    rows: 16,
    floorHex: 0x2a3342,
    floorAltHex: 0x232b38,
    wallHex: 0x1e293b,
    wallTopHex: 0x0f172a,
    rugHex: 0x0284c7,
    exitTile: { x: 13, y: 14 },
    spawnTile: { x: 13, y: 12 },
    stations: [
      { id: "proj-city", label: "PORTFOLIO", prompt: "Press E · View Project", tileX: 6, tileY: 6, color: "#38bdf8", prop: "screen", action: { kind: "project", projectId: "ketan-city-world" } },
      { id: "proj-jira", label: "JIRA AGENT", prompt: "Press E · View Project", tileX: 13, tileY: 6, color: "#f472b6", prop: "screen", action: { kind: "project", projectId: "agent-triage-blueprint" } },
      { id: "proj-all", label: "ALL BUILDS", prompt: "Press E · Open Gallery", tileX: 19, tileY: 6, color: "#10b981", prop: "trophy", action: { kind: "all_projects" } },
      { id: "proj-up", label: "STAIRS · F2", prompt: "Press E · R&D Floor (F2)", tileX: 21, tileY: 11, color: "#fbbf24", prop: "stairs_up", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 23, tileY: 3, solid: true },
      { prop: "cabinet", tileX: 3, tileY: 8, solid: true },
      { prop: "lamp_floor", tileX: 4, tileY: 11, solid: true },
      { prop: "lamp_floor", tileX: 23, tileY: 8, solid: true },
      { prop: "table", tileX: 9, tileY: 12, solid: true },
      { prop: "sofa", tileX: 8, tileY: 10, solid: true },
      { prop: "sofa", tileX: 11, tileY: 10, solid: true },
      { prop: "plant", tileX: 2, tileY: 13, solid: true },
      { prop: "plant", tileX: 23, tileY: 13, solid: true },
    ],
    npcs: [
      {
        id: "proj-curator",
        name: "Curator",
        role: "Projects · F1",
        tileX: 16,
        tileY: 9,
        color: "#f472b6",
        accent: "#fbbf24",
        greeting: "Take a look around.",
        lines: [
          "Click any screen for a quick summary and link. Two more builds sit upstairs.",
        ],
        linkedZoneId: "projects",
      },
    ],
    upperFloor: {
      title: "Projects · Floor 2",
      subtitle: "Docs sync and voice routing",
      stations: [
        { id: "proj-rag", label: "RAG ENGINE", prompt: "Press E · View Project", tileX: 9, tileY: 6, color: "#a78bfa", prop: "screen", action: { kind: "project", projectId: "rag-docs-sync" } },
        { id: "proj-voice", label: "VOICE ROUTER", prompt: "Press E · View Project", tileX: 18, tileY: 6, color: "#fb923c", prop: "desk", action: { kind: "project", projectId: "voice-ai-sandbox" } },
        { id: "proj-down", label: "STAIRS · F1", prompt: "Press E · Showcase (F1)", tileX: 5, tileY: 11, color: "#38bdf8", prop: "stairs_down", action: { kind: "floor", targetFloor: 1 } },
      ],
      decor: [
        { prop: "server", tileX: 2, tileY: 3, solid: true },
        { prop: "plant", tileX: 23, tileY: 3, solid: true },
        { prop: "cabinet", tileX: 22, tileY: 8, solid: true },
        { prop: "lamp_floor", tileX: 4, tileY: 8, solid: true },
        { prop: "lamp_floor", tileX: 22, tileY: 12, solid: true },
        { prop: "meeting_table", tileX: 16, tileY: 10, solid: true },
        { prop: "sofa", tileX: 11, tileY: 10, solid: true },
      ],
      npcs: [],
    },
  },
  arcade: {
    id: "arcade",
    title: "Arcade",
    subtitle: "Snake, Brick Breaker, and Memory Match",
    theme: "arcade",
    accent: "#ec4899",
    cols: 26,
    rows: 16,
    floorHex: 0x1e1b4b,
    floorAltHex: 0x261d56,
    wallHex: 0x311042,
    wallTopHex: 0x0f0720,
    rugHex: 0xec4899,
    exitTile: { x: 13, y: 14 },
    spawnTile: { x: 13, y: 12 },
    stations: [
      { id: "arc-snake", label: "SNAKE", prompt: "Press E · Play Snake", tileX: 6, tileY: 5, color: "#34d399", prop: "arcade_cab", action: { kind: "arcade", tab: "snake" } },
      { id: "arc-bricks", label: "BRICK BREAKER", prompt: "Press E · Play Brick Breaker", tileX: 13, tileY: 5, color: "#38bdf8", prop: "arcade_cab", action: { kind: "arcade", tab: "bricks" } },
      { id: "arc-match", label: "MEMORY MATCH", prompt: "Press E · Play Memory Match", tileX: 20, tileY: 5, color: "#f472b6", prop: "arcade_cab", action: { kind: "arcade", tab: "match" } },
      { id: "arc-all", label: "ALL GAMES", prompt: "Press E · Open Arcade", tileX: 13, tileY: 10, color: "#fbbf24", prop: "trophy", action: { kind: "arcade" } },
    ],
    decor: [
      { prop: "arcade_cab", tileX: 3, tileY: 5, solid: true },
      { prop: "arcade_cab", tileX: 23, tileY: 5, solid: true },
      { prop: "table", tileX: 5, tileY: 9, solid: true },
      { prop: "table", tileX: 20, tileY: 9, solid: true },
      { prop: "sofa", tileX: 4, tileY: 11, solid: true },
      { prop: "sofa", tileX: 7, tileY: 11, solid: true },
      { prop: "sofa", tileX: 18, tileY: 11, solid: true },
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
        tileY: 8,
        color: "#ec4899",
        accent: "#34d399",
        greeting: "Free play — no coins needed!",
        lines: [
          "Enjoy 3 classic games: Snake, Brick Breaker, and Memory Match. Your best scores save automatically in your browser!",
        ],
        linkedZoneId: "arcade",
      },
    ],
  },
  education: {
    id: "education",
    title: "Education · Floor 1",
    subtitle: "LNMIIT (2019–2023)",
    theme: "library",
    accent: "#ef4444",
    cols: 24,
    rows: 15,
    floorHex: 0xdcc6a8,
    floorAltHex: 0xd1b997,
    wallHex: 0x7f1d1d,
    wallTopHex: 0x450a0a,
    rugHex: 0x991b1b,
    exitTile: { x: 12, y: 13 },
    spawnTile: { x: 12, y: 11 },
    stations: [
      { id: "edu-deg", label: "B.TECH CCE", prompt: "Press E · Degree Info", tileX: 10, tileY: 5, color: "#fbbf24", prop: "trophy", action: { kind: "education" } },
      { id: "edu-cv", label: "FULL CV", prompt: "Press E · Full Timeline", tileX: 16, tileY: 7, color: "#10b981", prop: "screen", action: { kind: "cv" } },
      { id: "edu-up", label: "STAIRS · F2", prompt: "Press E · Mezzanine (F2)", tileX: 19, tileY: 11, color: "#fbbf24", prop: "stairs_up", action: { kind: "floor", targetFloor: 2 } },
    ],
    decor: [
      { prop: "shelf", tileX: 3, tileY: 2, solid: true },
      { prop: "shelf", tileX: 6, tileY: 2, solid: true },
      { prop: "shelf", tileX: 15, tileY: 2, solid: true },
      { prop: "shelf", tileX: 18, tileY: 2, solid: true },
      { prop: "meeting_table", tileX: 16, tileY: 10, solid: true },
      { prop: "table", tileX: 7, tileY: 11, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 10, solid: true },
      { prop: "lamp_floor", tileX: 20, tileY: 7, solid: true },
      { prop: "sofa", tileX: 4, tileY: 11, solid: true },
      { prop: "plant", tileX: 2, tileY: 6, solid: true },
    ],
    npcs: [
      {
        id: "edu-guide",
        name: "Alumni",
        role: "LNMIIT 2023",
        tileX: 7,
        tileY: 8,
        color: "#ef4444",
        accent: "#fbbf24",
        greeting: "Class of 2023.",
        lines: [
          "My first backend role during college is up the stairs.",
        ],
        linkedZoneId: "education",
      },
    ],
    upperFloor: {
      title: "Education Hall · Floor 2 (Mezzanine)",
      subtitle: "Early undergraduate work & study lounge",
      stations: [
        { id: "edu-web3", label: "FIRST ROLE", prompt: "Press E · DeMons 2021", tileX: 12, tileY: 6, color: "#2dd4bf", prop: "desk", action: { kind: "experience", key: "demons" } },
        { id: "edu-down", label: "STAIRS · F1", prompt: "Press E · Main Hall (F1)", tileX: 5, tileY: 11, color: "#38bdf8", prop: "stairs_down", action: { kind: "floor", targetFloor: 1 } },
      ],
      decor: [
        { prop: "shelf", tileX: 4, tileY: 2, solid: true },
        { prop: "shelf", tileX: 8, tileY: 2, solid: true },
        { prop: "shelf", tileX: 16, tileY: 2, solid: true },
        { prop: "meeting_table", tileX: 11, tileY: 10, solid: true },
        { prop: "lamp_floor", tileX: 3, tileY: 8, solid: true },
        { prop: "lamp_floor", tileX: 20, tileY: 10, solid: true },
        { prop: "cabinet", tileX: 18, tileY: 12, solid: true },
        { prop: "sofa", tileX: 16, tileY: 10, solid: true },
        { prop: "plant", tileX: 20, tileY: 4, solid: true },
      ],
      npcs: [],
    },
  },
  hobbies: {
    id: "hobbies",
    title: "Hobbies",
    subtitle: "Travel, games, reading, and chai",
    theme: "lounge",
    accent: "#f97316",
    cols: 24,
    rows: 15,
    floorHex: 0xd0ac86,
    floorAltHex: 0xc59f77,
    wallHex: 0x78350f,
    wallTopHex: 0x451a03,
    rugHex: 0xea580c,
    exitTile: { x: 12, y: 13 },
    spawnTile: { x: 12, y: 11 },
    stations: [
      { id: "hob-gallery", label: "HOBBIES", prompt: "Press E · View Hobbies", tileX: 6, tileY: 6, color: "#fb923c", prop: "shelf", action: { kind: "hobbies" } },
      { id: "hob-chai", label: "CHAI BAR", prompt: "Press E · Grab Chai!", tileX: 12, tileY: 5, color: "#fbbf24", prop: "bar", action: { kind: "chai" } },
      { id: "hob-facts", label: "FUN FACTS", prompt: "Press E · Fun Facts", tileX: 18, tileY: 6, color: "#38bdf8", prop: "trophy", action: { kind: "funfacts" } },
      { id: "hob-arcade", label: "ARCADE", prompt: "Press E · Classic Games", tileX: 18, tileY: 10, color: "#f472b6", prop: "screen", action: { kind: "arcade" } },
    ],
    decor: [
      { prop: "table", tileX: 5, tileY: 8, solid: true },
      { prop: "table", tileX: 15, tileY: 8, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 9, solid: true },
      { prop: "lamp_floor", tileX: 20, tileY: 5, solid: true },
      { prop: "cabinet", tileX: 9, tileY: 12, solid: true },
      { prop: "sofa", tileX: 4, tileY: 10, solid: true },
      { prop: "sofa", tileX: 7, tileY: 10, solid: true },
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 21, tileY: 3, solid: true },
      { prop: "plant", tileX: 2, tileY: 12, solid: true },
      { prop: "plant", tileX: 21, tileY: 12, solid: true },
    ],
    npcs: [
      {
        id: "chai-host-inside",
        name: "Chai Host",
        role: "Lounge",
        tileX: 10,
        tileY: 8,
        color: "#fbbf24",
        accent: "#fb923c",
        greeting: "Help yourself to chai.",
        lines: [
          "Try the bar for a quick speed boost, or browse the shelves for interests and quick facts.",
        ],
        linkedZoneId: "hobbies",
      },
    ],
  },
  contact: {
    id: "contact",
    title: "Contact",
    subtitle: "Available for consulting and freelance work",
    theme: "concierge",
    accent: "#10b981",
    cols: 24,
    rows: 15,
    floorHex: 0xe6edf5,
    floorAltHex: 0xd9e3ef,
    wallHex: 0x064e3b,
    wallTopHex: 0x022c22,
    rugHex: 0x059669,
    exitTile: { x: 12, y: 13 },
    spawnTile: { x: 12, y: 11 },
    stations: [
      { id: "cnt-form", label: "MESSAGE DESK", prompt: "Press E · Contact Form", tileX: 12, tileY: 5, color: "#10b981", prop: "desk", action: { kind: "contact" } },
      { id: "cnt-cv", label: "RESUME / CV", prompt: "Press E · Download CV", tileX: 6, tileY: 8, color: "#38bdf8", prop: "screen", action: { kind: "cv" } },
      { id: "cnt-chai", label: "ESPRESSO", prompt: "Press E · Speed Boost", tileX: 18, tileY: 8, color: "#fbbf24", prop: "bar", action: { kind: "chai" } },
    ],
    decor: [
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 21, tileY: 3, solid: true },
      { prop: "lamp_floor", tileX: 3, tileY: 7, solid: true },
      { prop: "lamp_floor", tileX: 20, tileY: 7, solid: true },
      { prop: "table", tileX: 7, tileY: 11, solid: true },
      { prop: "table", tileX: 16, tileY: 11, solid: true },
      { prop: "cabinet", tileX: 4, tileY: 4, solid: true },
      { prop: "plant", tileX: 2, tileY: 12, solid: true },
      { prop: "plant", tileX: 21, tileY: 12, solid: true },
      { prop: "sofa", tileX: 4, tileY: 11, solid: true },
      { prop: "sofa", tileX: 19, tileY: 11, solid: true },
    ],
    npcs: [
      {
        id: "contact-concierge",
        name: "Reception",
        role: "Contact Hub",
        tileX: 15,
        tileY: 7,
        color: "#10b981",
        accent: "#fbbf24",
        greeting: "Thanks for stopping by.",
        lines: [
          "Use the desk to send a note for consulting or freelance work.",
        ],
        linkedZoneId: "contact",
      },
    ],
  },
};
