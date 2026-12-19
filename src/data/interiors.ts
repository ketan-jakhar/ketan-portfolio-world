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
  | { kind: "arcade"; tab?: "bugs" | "kafka" | "match" }
  | { kind: "about" }
  | { kind: "education" }
  | { kind: "hobbies" }
  | { kind: "funfacts" }
  | { kind: "contact" }
  | { kind: "cv" }
  | { kind: "chai" };

export interface InteriorStation {
  id: string;
  label: string;
  prompt: string;
  tileX: number;
  tileY: number;
  color: string;
  prop: "desk" | "screen" | "trophy" | "bar" | "shelf";
  action: StationAction;
}

export interface InteriorDecor {
  prop: "plant" | "sofa" | "shelf" | "desk" | "server";
  tileX: number;
  tileY: number;
  solid?: boolean;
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
}

export const INTERIORS: Record<ZoneId, InteriorBlueprint> = {
  hub: {
    id: "hub",
    title: "About Me · Ketan's Loft",
    subtitle: "Bio, Chittorgarh roots, principles & current focus",
    theme: "loft",
    accent: "#38bdf8",
    cols: 24,
    rows: 15,
    floorHex: 0xd8ba96,
    floorAltHex: 0xcfae88,
    wallHex: 0x334155,
    wallTopHex: 0x0f172a,
    rugHex: 0x0284c7,
    exitTile: { x: 12, y: 13 },
    spawnTile: { x: 12, y: 11 },
    stations: [
      { id: "about-bio", label: "MY STORY", prompt: "Press E · Read Bio", tileX: 6, tileY: 6, color: "#38bdf8", prop: "desk", action: { kind: "about" } },
      { id: "about-cv", label: "FULL CV", prompt: "Press E · View Résumé", tileX: 12, tileY: 5, color: "#10b981", prop: "screen", action: { kind: "cv" } },
      { id: "about-facts", label: "FUN FACTS", prompt: "Press E · Fun Facts", tileX: 18, tileY: 6, color: "#f59e0b", prop: "trophy", action: { kind: "funfacts" } },
      { id: "about-contact", label: "SAY HI", prompt: "Press E · Contact", tileX: 18, tileY: 10, color: "#f472b6", prop: "bar", action: { kind: "contact" } },
    ],
    decor: [
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 21, tileY: 3, solid: true },
      { prop: "plant", tileX: 2, tileY: 12, solid: true },
      { prop: "plant", tileX: 21, tileY: 12, solid: true },
      { prop: "sofa", tileX: 5, tileY: 10, solid: true },
      { prop: "sofa", tileX: 8, tileY: 10, solid: true },
      { prop: "shelf", tileX: 5, tileY: 2, solid: true },
      { prop: "shelf", tileX: 8, tileY: 2, solid: true },
      { prop: "shelf", tileX: 15, tileY: 2, solid: true },
      { prop: "shelf", tileX: 18, tileY: 2, solid: true },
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
        greeting: "Welcome to Ketan's Loft!",
        lines: [
          "Ketan is a Fullstack AI Engineer at SEPHORA and an AI-enabled builder based in Chittorgarh, Rajasthan.",
          "Check out MY STORY for his principles, FULL CV for a printable résumé, or FUN FACTS for trivia!",
        ],
        linkedZoneId: "hub",
      },
    ],
  },
  work: {
    id: "work",
    title: "Work HQ · Career Floor",
    subtitle: "5 roles across E-commerce, SaaS, AI Voice, Fintech & Web3",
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
      { id: "work-sephora", label: "SEPHORA (NOW)", prompt: "Press E · Sephora AI", tileX: 6, tileY: 5, color: "#f472b6", prop: "desk", action: { kind: "experience", key: "sephora" } },
      { id: "work-dashclicks", label: "DASHCLICKS", prompt: "Press E · DashClicks (Prev)", tileX: 14, tileY: 5, color: "#a78bfa", prop: "desk", action: { kind: "experience", key: "dashclicks" } },
      { id: "work-rplan", label: "RESOURCEPLAN", prompt: "Press E · ResourcePlan", tileX: 22, tileY: 5, color: "#fb923c", prop: "desk", action: { kind: "experience", key: "resourceplan" } },
      { id: "work-zelta", label: "ZELTALABS", prompt: "Press E · ZeltaLabs", tileX: 9, tileY: 11, color: "#34d399", prop: "desk", action: { kind: "experience", key: "zeltalabs" } },
      { id: "work-demons", label: "DEMONS", prompt: "Press E · DeMons Web3", tileX: 19, tileY: 11, color: "#2dd4bf", prop: "desk", action: { kind: "experience", key: "demons" } },
    ],
    decor: [
      { prop: "server", tileX: 2, tileY: 3, solid: true },
      { prop: "server", tileX: 25, tileY: 3, solid: true },
      { prop: "plant", tileX: 2, tileY: 14, solid: true },
      { prop: "plant", tileX: 25, tileY: 14, solid: true },
      { prop: "sofa", tileX: 12, tileY: 12, solid: true },
      { prop: "sofa", tileX: 15, tileY: 12, solid: true },
      { prop: "plant", tileX: 9, tileY: 3, solid: true },
      { prop: "plant", tileX: 18, tileY: 3, solid: true },
    ],
    npcs: [
      {
        id: "work-eng-lead",
        name: "AI Lead",
        role: "Work HQ",
        tileX: 14,
        tileY: 9,
        color: "#f472b6",
        accent: "#38bdf8",
        greeting: "Welcome to the Engineering Floor!",
        lines: [
          "Ketan is currently a Fullstack AI Engineer at SEPHORA (Nov 2025 – Present). DashClicks was his previous company (Jan–Oct 2025).",
          "Walk up to any of the 5 company desks to explore his real career impact.",
        ],
        linkedZoneId: "work",
      },
      {
        id: "work-qa-agent",
        name: "QA Agent",
        role: "Bug Triage",
        tileX: 8,
        tileY: 6,
        color: "#a78bfa",
        accent: "#fbbf24",
        greeting: "Zero manual triage needed!",
        lines: [
          "Visit the SEPHORA desk to read about Ketan's TypeScript + Node.js automated Jira bug-triage agent.",
        ],
        linkedZoneId: "work",
      },
    ],
  },
  skills: {
    id: "skills",
    title: "Skills Lab · 9 Tech Stations",
    subtitle: "Spacious research floor covering all 9 engineering domains",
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
      { id: "sk-lang", label: "LANGUAGES", prompt: "Press E · TS/JS/Py", tileX: 4, tileY: 5, color: "#f59e0b", prop: "screen", action: { kind: "skill", categoryId: "languages" } },
      { id: "sk-stack", label: "FULLSTACK", prompt: "Press E · React/Node", tileX: 9, tileY: 5, color: "#38bdf8", prop: "screen", action: { kind: "skill", categoryId: "fullstack" } },
      { id: "sk-ai", label: "AI ARCH", prompt: "Press E · RAG/MCP", tileX: 14, tileY: 5, color: "#a78bfa", prop: "screen", action: { kind: "skill", categoryId: "ai-arch" } },
      { id: "sk-fw", label: "AGENTS", prompt: "Press E · LangGraph", tileX: 19, tileY: 5, color: "#c084fc", prop: "screen", action: { kind: "skill", categoryId: "ai-fw" } },
      { id: "sk-tools", label: "AI TOOLS", prompt: "Press E · Dev Tools", tileX: 24, tileY: 5, color: "#f472b6", prop: "screen", action: { kind: "skill", categoryId: "ai-tools" } },
      { id: "sk-db", label: "DATA/VECTORS", prompt: "Press E · DBs & Vec", tileX: 5, tileY: 10, color: "#34d399", prop: "screen", action: { kind: "skill", categoryId: "db" } },
      { id: "sk-cloud", label: "CLOUD/DEVOPS", prompt: "Press E · Docker/AWS", tileX: 11, tileY: 10, color: "#60a5fa", prop: "screen", action: { kind: "skill", categoryId: "devops" } },
      { id: "sk-events", label: "MESSAGING", prompt: "Press E · Kafka", tileX: 17, tileY: 10, color: "#fb923c", prop: "screen", action: { kind: "skill", categoryId: "messaging" } },
      { id: "sk-web3", label: "WEB3", prompt: "Press E · Ethers/Tron", tileX: 23, tileY: 10, color: "#2dd4bf", prop: "screen", action: { kind: "skill", categoryId: "web3" } },
      { id: "sk-all", label: "ALL 9 SKILLS", prompt: "Press E · Full Matrix", tileX: 14, tileY: 12, color: "#fbbf24", prop: "trophy", action: { kind: "all_skills" } },
    ],
    decor: [
      { prop: "server", tileX: 2, tileY: 3, solid: true },
      { prop: "server", tileX: 2, tileY: 8, solid: true },
      { prop: "server", tileX: 25, tileY: 3, solid: true },
      { prop: "server", tileX: 25, tileY: 8, solid: true },
      { prop: "plant", tileX: 2, tileY: 14, solid: true },
      { prop: "plant", tileX: 25, tileY: 14, solid: true },
    ],
    npcs: [
      {
        id: "skills-architect",
        name: "Architect",
        role: "Skills Lab",
        tileX: 11,
        tileY: 7,
        color: "#38bdf8",
        accent: "#34d399",
        greeting: "Every terminal is live!",
        lines: [
          "Walk between both bays to explore all 9 tech domains — from TypeScript & Python to LangGraph, Qdrant, Kafka & Web3.",
          "Hit ALL 9 SKILLS at the center podium for a filterable matrix view.",
        ],
        linkedZoneId: "skills",
      },
    ],
  },
  projects: {
    id: "projects",
    title: "Projects Studio · Build Gallery",
    subtitle: "Spacious showcase pods for side projects & open builds",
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
      { id: "proj-city", label: "KETAN CITY", prompt: "Press E · View Project", tileX: 5, tileY: 5, color: "#38bdf8", prop: "screen", action: { kind: "project", projectId: "ketan-city-world" } },
      { id: "proj-jira", label: "JIRA AGENT", prompt: "Press E · View Project", tileX: 13, tileY: 5, color: "#f472b6", prop: "screen", action: { kind: "project", projectId: "agent-triage-blueprint" } },
      { id: "proj-rag", label: "RAG ENGINE", prompt: "Press E · View Project", tileX: 21, tileY: 5, color: "#a78bfa", prop: "screen", action: { kind: "project", projectId: "rag-docs-sync" } },
      { id: "proj-voice", label: "VOICE ROUTER", prompt: "Press E · View Project", tileX: 7, tileY: 10, color: "#fb923c", prop: "desk", action: { kind: "project", projectId: "voice-ai-sandbox" } },
      { id: "proj-all", label: "ALL BUILDS", prompt: "Press E · Open Gallery", tileX: 19, tileY: 10, color: "#10b981", prop: "trophy", action: { kind: "all_projects" } },
    ],
    decor: [
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 23, tileY: 3, solid: true },
      { prop: "sofa", tileX: 11, tileY: 9, solid: true },
      { prop: "sofa", tileX: 14, tileY: 9, solid: true },
      { prop: "server", tileX: 2, tileY: 12, solid: true },
      { prop: "plant", tileX: 23, tileY: 12, solid: true },
    ],
    npcs: [
      {
        id: "proj-curator",
        name: "Curator",
        role: "Projects Studio",
        tileX: 17,
        tileY: 7,
        color: "#f472b6",
        accent: "#fbbf24",
        greeting: "Welcome to the Build Gallery!",
        lines: [
          "Each glowing pod features a real AI-enabled build or blueprint. Want the full filterable list? Open ALL BUILDS or visit /projects!",
        ],
        linkedZoneId: "projects",
      },
    ],
  },
  arcade: {
    id: "arcade",
    title: "Arcade Hall · Mini Games",
    subtitle: "Pick a glowing cabinet to play & beat your high score!",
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
      { id: "arc-bugs", label: "BUG SQUASHER", prompt: "Press E · Play Bug Squasher", tileX: 6, tileY: 5, color: "#f472b6", prop: "screen", action: { kind: "arcade", tab: "bugs" } },
      { id: "arc-kafka", label: "KAFKA CATCH", prompt: "Press E · Play Kafka Catch", tileX: 13, tileY: 5, color: "#34d399", prop: "screen", action: { kind: "arcade", tab: "kafka" } },
      { id: "arc-match", label: "STACK MATCH", prompt: "Press E · Play Stack Match", tileX: 20, tileY: 5, color: "#38bdf8", prop: "screen", action: { kind: "arcade", tab: "match" } },
      { id: "arc-all", label: "ALL GAMES", prompt: "Press E · Open Arcade Hub", tileX: 13, tileY: 10, color: "#fbbf24", prop: "trophy", action: { kind: "arcade" } },
    ],
    decor: [
      { prop: "sofa", tileX: 4, tileY: 11, solid: true },
      { prop: "sofa", tileX: 7, tileY: 11, solid: true },
      { prop: "sofa", tileX: 18, tileY: 11, solid: true },
      { prop: "sofa", tileX: 21, tileY: 11, solid: true },
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 23, tileY: 3, solid: true },
      { prop: "server", tileX: 2, tileY: 7, solid: true },
      { prop: "server", tileX: 23, tileY: 7, solid: true },
    ],
    npcs: [
      {
        id: "arcade-insider",
        name: "Arcade Host",
        role: "High Scores",
        tileX: 9,
        tileY: 8,
        color: "#ec4899",
        accent: "#34d399",
        greeting: "Free play — no coins needed!",
        lines: [
          "Try Bug Squasher (Sephora Jira triage sprint), Kafka Catch (UnTrade 200ms vs 5s CQRS at ZeltaLabs!), and AI Stack Match. High scores save locally in your browser!",
        ],
        linkedZoneId: "arcade",
      },
    ],
  },
  education: {
    id: "education",
    title: "Education Hall · LNMIIT",
    subtitle: "B.Tech in Computer & Communication Engineering (2019–2023)",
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
      { id: "edu-deg", label: "B.TECH CCE", prompt: "Press E · Degree Info", tileX: 12, tileY: 5, color: "#fbbf24", prop: "trophy", action: { kind: "education" } },
      { id: "edu-web3", label: "FIRST ROLE", prompt: "Press E · DeMons 2021", tileX: 6, tileY: 9, color: "#2dd4bf", prop: "desk", action: { kind: "experience", key: "demons" } },
      { id: "edu-cv", label: "FULL CV", prompt: "Press E · Full Timeline", tileX: 18, tileY: 9, color: "#10b981", prop: "screen", action: { kind: "cv" } },
    ],
    decor: [
      { prop: "shelf", tileX: 3, tileY: 2, solid: true },
      { prop: "shelf", tileX: 6, tileY: 2, solid: true },
      { prop: "shelf", tileX: 9, tileY: 2, solid: true },
      { prop: "shelf", tileX: 15, tileY: 2, solid: true },
      { prop: "shelf", tileX: 18, tileY: 2, solid: true },
      { prop: "shelf", tileX: 21, tileY: 2, solid: true },
      { prop: "sofa", tileX: 4, tileY: 12, solid: true },
      { prop: "sofa", tileX: 19, tileY: 12, solid: true },
      { prop: "plant", tileX: 2, tileY: 6, solid: true },
      { prop: "plant", tileX: 21, tileY: 6, solid: true },
    ],
    npcs: [
      {
        id: "edu-guide",
        name: "Alumni",
        role: "LNMIIT 2023",
        tileX: 15,
        tileY: 7,
        color: "#ef4444",
        accent: "#fbbf24",
        greeting: "Class of 2019–2023!",
        lines: [
          "Ketan earned his B.Tech in Computer & Communication Engineering at LNMIIT, and started shipping production backend APIs at DeMons during undergrad (Nov 2021)!",
        ],
        linkedZoneId: "education",
      },
    ],
  },
  hobbies: {
    id: "hobbies",
    title: "Hobbies & Chai Lounge",
    subtitle: "Grab a chai boost, explore hobbies, fun facts & games",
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
      { id: "hob-arcade", label: "MINI GAMES", prompt: "Press E · Play Arcade", tileX: 18, tileY: 10, color: "#f472b6", prop: "screen", action: { kind: "arcade" } },
    ],
    decor: [
      { prop: "sofa", tileX: 4, tileY: 10, solid: true },
      { prop: "sofa", tileX: 7, tileY: 10, solid: true },
      { prop: "plant", tileX: 2, tileY: 3, solid: true },
      { prop: "plant", tileX: 21, tileY: 3, solid: true },
      { prop: "plant", tileX: 2, tileY: 12, solid: true },
      { prop: "plant", tileX: 21, tileY: 12, solid: true },
      { prop: "shelf", tileX: 5, tileY: 2, solid: true },
      { prop: "shelf", tileX: 19, tileY: 2, solid: true },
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
        greeting: "Grab a hot masala chai!",
        lines: [
          "Press E at the CHAI BAR for a 10-second speed boost — golden aura included!",
          "Or try the MINI GAMES screen right here in the lounge corner.",
        ],
        linkedZoneId: "hobbies",
      },
    ],
  },
  contact: {
    id: "contact",
    title: "Contact Hub · Say Hello",
    subtitle: "Open to Consulting & Freelance Gigs (not full-time)",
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
      { prop: "plant", tileX: 2, tileY: 12, solid: true },
      { prop: "plant", tileX: 21, tileY: 12, solid: true },
      { prop: "sofa", tileX: 5, tileY: 11, solid: true },
      { prop: "sofa", tileX: 18, tileY: 11, solid: true },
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
        greeting: "Let's build something great!",
        lines: [
          "Ketan is based in Chittorgarh, Rajasthan and currently works as a Fullstack AI Engineer at SEPHORA.",
          "He is not seeking full-time jobs — reach out at the MESSAGE DESK for AI consulting or freelance gigs!",
        ],
        linkedZoneId: "contact",
      },
    ],
  },
};
