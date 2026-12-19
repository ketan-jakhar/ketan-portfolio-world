export type ZoneId =
  | "hub"
  | "work"
  | "skills"
  | "projects"
  | "arcade"
  | "education"
  | "hobbies"
  | "contact";

export type ZoneKind = "hub" | "experience" | "skills" | "education" | "contact";

export interface ExperienceItem {
  company: string;
  subtitle?: string;
  role: string;
  location: string;
  period: string;
  badge: string;
  summary: string;
  highlights: { label?: string; text: string; metric?: string }[];
  tech: string[];
}

export interface SkillCategory {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  icon: string;
  items: string[];
}

export interface SideProject {
  id: string;
  title: string;
  tagline: string;
  description: string;
  status: "LIVE" | "ACTIVE" | "OPEN SOURCE" | "CONCEPT";
  category: "AI Agents" | "Full-Stack" | "RAG & Tools" | "Developer Experience";
  tech: string[];
  link?: string;
  repoHint?: string;
  highlight?: string;
}

export interface HobbyItem {
  id: string;
  title: string;
  emoji: string;
  description: string;
  tag: string;
  editableNote?: boolean;
}

export interface ZoneDefinition {
  id: ZoneId;
  shortName: string;
  title: string;
  subtitle: string;
  kind: ZoneKind;
  hotkey: string; // "0".."8"
  accent: string;
  badgeColor: string;
  tileX: number;
  tileY: number;
  bounds: { x: number; y: number; w: number; h: number };
  spawnTile: { x: number; y: number };
  promptLabel: string;
  headlineMetric?: string;
  toastLine: string;
  demo?: "rag" | "cqrs" | "bugs" | "chai" | "voice";
}

export interface NpcDefinition {
  id: string;
  name: string;
  role: string;
  tileX: number;
  tileY: number;
  color: string;
  accent: string;
  greeting: string;
  lines: string[];
  linkedZoneId?: ZoneId;
}

export interface RagPreset {
  id: string;
  question: string;
  intent: string;
  vectorMatches: string[];
  answer: string;
  sourceZone: ZoneId;
}

export const PROFILE = {
  name: "Ketan Jakhar",
  hudName: "KETAN JAKHAR",
  worldName: "Ketan City",
  title: "AI Engineer & Builder @ SEPHORA",
  tagline: "AI Agents · AI-based Apps · Building anything with AI",
  currentCompany: "SEPHORA",
  currentRoleLabel: "Fullstack AI Engineer @ SEPHORA",
  hometown: "Chittorgarh, Rajasthan, India",
  shortLocation: "Chittorgarh, Rajasthan",
  cityStory:
    "Walkable pixel-art tech city built in code — zero external images.",
  availability: "OPEN TO CONSULTING & FREELANCE",
  availabilityShort: "CONSULTING",
  availabilityDetail: "AI consulting & freelance only (not full-time).",
  phone: "+91 94617 21651",
  phoneHref: "tel:+919461721651",
  whatsappHref: "https://wa.me/919461721651?text=Hi%20Ketan%2C%20I%20just%20explored%20Ketan%20City!",
  email: "ketanjakhar29@gmail.com",
  github: "https://github.com/ketan-jakhar",
  githubHandle: "github.com/ketan-jakhar",
  linkedin: "https://www.linkedin.com/in/ketan-jakhar-841282191",
  linkedinHandle: "ketan-jakhar-841282191",
  summary:
    "AI Engineer & Builder focused on creating autonomous AI agents, AI-powered applications, and end-to-end products — turning ideas into shipped software using AI.",
  personalBio:
    "Fullstack AI Engineer @ SEPHORA · Building AI Agents, AI apps & anything with AI.",
  philosophy: [
    {
      title: "AI-First Builder",
      desc: "Turn any idea into a working AI product fast.",
    },
    {
      title: "Agents That Ship",
      desc: "Autonomous, grounded & human-in-the-loop.",
    },
    {
      title: "Strong Foundations",
      desc: "Clean architecture backed by real metrics.",
    },
  ],
  nowFocus: [
    "AI Agents & catalog/CMS AI @ SEPHORA",
    "Autonomous workflows, MCP & LangGraph apps",
    "Building anything fast with AI tooling",
  ],
  hudBars: [
    { id: "ai", label: "AI", value: 96, text: "Agents · Apps", color: "#0ea5e9", detail: "AI Agents, RAG & autonomous workflows @ SEPHORA & DashClicks" },
    { id: "build", label: "BUILD", value: 94, text: "AI-First", color: "#f472b6", detail: "Building fullstack AI apps & tooling end-to-end" },
    { id: "exp", label: "EXP", value: 84, text: "5+ yrs", color: "#10b981", detail: "5+ years across 5 companies (Nov 2021 – Present)" },
  ],
  tickerMetrics: [
    { value: "AI Agents", label: "CATALOG & JIRA BOT", company: "SEPHORA (Now)" },
    { value: "100K+", label: "DOCS GENERATED", company: "DashClicks" },
    { value: "95%", label: "RAG ACCURACY", company: "DashClicks" },
    { value: "80%", label: "EFFICIENCY GAIN", company: "EngagexAI · ResourcePlan" },
    { value: "65K+", label: "CONTACTS SCALED", company: "CapitalxAI · ResourcePlan" },
    { value: "$4M+", label: "ASSETS MANAGED", company: "UnTrade · ZeltaLabs" },
    { value: "600x", label: "KAFKA THROUGHPUT", company: "UnTrade · ZeltaLabs" },
    { value: "5s→200ms", label: "CQRS LATENCY", company: "UnTrade · ZeltaLabs" },
  ],
  education: {
    institution: "The LNM Institute of Information Technology",
    shortName: "LNMIIT",
    degree: "B.Tech in Computer and Communication Engineering",
    period: "2019 – 2023",
    location: "Rajasthan, India",
    highlights: [
      "Systems, networking & distributed architecture",
      "Shipped Web3 APIs at DeMons in college (Nov 2021)",
      "Backend Dev → Lead Backend → Fullstack AI @ SEPHORA",
    ],
  },
  funFacts: [
    "Chittorgarh, Rajasthan — hometown of Chittorgarh Fort",
    "B.Tech CCE (LNMIIT) · Shipped prod APIs during undergrad",
    "5 industries: E-comm · SaaS · Fintech · Media AI · Web3",
    "100% procedural pixel art — zero external images",
    "Chai Lounge speed boost & 3 runaway Jira bugs outside Work HQ",
  ],
};

// Editable personal side projects showcase — update links/details anytime in this single file!
export const SIDE_PROJECTS: SideProject[] = [
  {
    id: "ketan-city-world",
    title: "Ketan City Interactive Portfolio",
    tagline: "Walkable pixel-art portfolio city & GTA HUD",
    description: "Next.js + Phaser 3 · Joystick, Day/Night & A* walk.",
    status: "LIVE",
    category: "Full-Stack",
    tech: ["Next.js", "TypeScript", "Phaser 3", "Zustand", "Tailwind CSS"],
    link: "https://github.com/ketan-jakhar",
    highlight: "100% procedural pixel art · Zero assets",
  },
  {
    id: "agent-triage-blueprint",
    title: "Autonomous Jira Bug Triage Agent",
    tagline: "Auto-classify bugs & draft root-cause fixes",
    description: "SEPHORA-inspired TS/Node agent with human-in-the-loop review.",
    status: "ACTIVE",
    category: "AI Agents",
    tech: ["TypeScript", "Node.js", "LangGraph", "MCP", "LLMs"],
    link: "https://github.com/ketan-jakhar",
    highlight: "SEPHORA-inspired · Cuts QA overhead",
  },
  {
    id: "rag-docs-sync",
    title: "Self-Syncing RAG Documentation Engine",
    tagline: "PR-grounded AI documentation engine",
    description: "DashClicks-based RAG + GitHub Actions doc sync.",
    status: "OPEN SOURCE",
    category: "RAG & Tools",
    tech: ["Gemini AI", "LangGraph", "Qdrant", "Docusaurus", "GitHub Actions"],
    link: "https://github.com/ketan-jakhar",
    highlight: "DashClicks · 95% acc · -95% drift",
  },
  {
    id: "voice-ai-sandbox",
    title: "Multi-Provider AI Voice Agent Router",
    tagline: "Low-latency STT → LLM → TTS voice routing",
    description: "ResourcePlan-based Vapi + fallback voice orchestration.",
    status: "CONCEPT",
    category: "Developer Experience",
    tech: ["Node.js", "Python", "Vapi", "Deepgram", "Eleven Labs", "WebSockets"],
    link: "https://github.com/ketan-jakhar",
    highlight: "ResourcePlan · Hot-swap voice providers",
  },
];

// Editable hobbies & interests — tweak these in src/data/portfolio.ts anytime!
export const HOBBIES: HobbyItem[] = [
  {
    id: "chittorgarh-roots",
    title: "Travel & Architecture",
    emoji: "🗺️",
    description: "Rajasthan road trips & Chittorgarh Fort landmarks.",
    tag: "TRAVEL",
  },
  {
    id: "ai-tinkering",
    title: "AI Agent Experiments",
    emoji: "🤖",
    description: "LangGraph, MCP & building anything with AI.",
    tag: "BUILDER",
  },
  {
    id: "retro-games",
    title: "Open-World & City Games",
    emoji: "🎮",
    description: "GTA HUD clarity inspired this walkable city.",
    tag: "GAMING",
  },
  {
    id: "system-design",
    title: "System Design Deep Dives",
    emoji: "⚡",
    description: "Event streams, caching & postmortems.",
    tag: "CRAFT",
  },
  {
    id: "chai",
    title: "Masala Chai & Late Code",
    emoji: "☕",
    description: "Adrak-elaichi chai fuels dark-mode builds.",
    tag: "FUEL",
  },
  {
    id: "open-source-curiosity",
    title: "Dev Tools & Open Source",
    emoji: "🛠️",
    description: "Clean TypeScript & fast tactile web UIs.",
    tag: "CRAFT",
  },
];

export const EXPERIENCE: Record<
  "sephora" | "dashclicks" | "resourceplan" | "zeltalabs" | "demons",
  ExperienceItem
> = {
  sephora: {
    company: "SEPHORA",
    subtitle: "Global Beauty & E-Commerce",
    role: "Fullstack AI Engineer",
    location: "San Francisco, CA (Remote)",
    period: "Nov 2025 – Present",
    badge: "CURRENT",
    summary: "AI personalization, autonomous agents & automated Jira triage.",
    highlights: [
      {
        label: "Catalog & CMS AI",
        text: "AI discovery & personalization across CMS and product catalogs.",
        metric: "E-comm AI",
      },
      {
        label: "Autonomous Ops",
        text: "Internal workflow automation via autonomous AI agents.",
        metric: "AI Agents",
      },
      {
        label: "Jira Bug Triage Agent",
        text: "TS/Node.js agent for automated bug triage & resolution.",
        metric: "Jira Bot",
      },
    ],
    tech: ["TypeScript", "Node.js", "React.js", "Autonomous Agents", "MCP", "CMS & E-commerce"],
  },
  dashclicks: {
    company: "DashClicks",
    subtitle: "White-label SaaS for Marketing Agencies (Previous Company)",
    role: "Backend Engineer (AI Integrations)",
    location: "Remote",
    period: "Jan 2025 – Oct 2025",
    badge: "PREVIOUS",
    summary: "AI docs platform, multi-node RAG pipelines, auto doc-sync & Stripe.",
    highlights: [
      {
        label: "RAG Docs Platform",
        text: "Gemini + Docusaurus docs for 15+ Node.js microservices.",
        metric: "100K+ lines · 95%",
      },
      {
        label: "Multi-Node AI Pipeline",
        text: "Intent classification, vector search & grounded RAG.",
        metric: "Multi-node RAG",
      },
      {
        label: "LLM Doc Sync",
        text: "GitHub Actions auto-sync cutting markdown drift by 95%.",
        metric: "-95% drift",
      },
      {
        label: "Payments & DB",
        text: "Stripe (Apple/Google Pay) + MongoDB v8 migration.",
        metric: "Stripe · Mongo v8",
      },
    ],
    tech: ["Google Gemini AI", "PocketFlow", "RAG", "TypeScript", "Node.js", "Docusaurus", "GitHub Actions", "Stripe", "MongoDB v8", "Qdrant"],
  },
  resourceplan: {
    company: "ResourcePlan",
    subtitle: "AI Platforms for Content Marketing & Fundraising",
    role: "Lead Backend Developer",
    location: "Rajasthan, India",
    period: "Feb 2024 – Dec 2024",
    badge: "LEAD",
    summary: "Backend & DevOps lead for content & fundraising AI platforms.",
    highlights: [
      {
        label: "Backend & DevOps",
        text: "End-to-end ownership with high availability.",
        metric: "Lead · HA",
      },
      {
        label: "EngagexAI",
        text: "Automated multimedia AI workflows.",
        metric: "+80% efficiency",
      },
      {
        label: "Voice AI Agents",
        text: "Vapi + Azure, OpenAI, Eleven Labs & Deepgram.",
        metric: "Voice AI",
      },
      {
        label: "CapitalxAI",
        text: "Scaled fundraising CRM backend & cut infra spend.",
        metric: "65K+ · ~$1K/mo",
      },
    ],
    tech: ["Node.js", "Python", "Vapi", "OpenAI", "Azure", "Eleven Labs", "Deepgram", "Docker", "AWS/GCP"],
  },
  zeltalabs: {
    company: "ZeltaLabs",
    subtitle: "Fintech & Algorithmic Trading Platform (UnTrade)",
    role: "Backend Developer",
    location: "Rajasthan, India",
    period: "Dec 2022 – Feb 2024",
    badge: "SCALE",
    summary: "High-throughput trading backend for UnTrade.",
    highlights: [
      {
        label: "UnTrade Platform",
        text: "Led backend managing $4M+ assets for 28K+ users.",
        metric: "$4M+ · 28K+ users",
      },
      {
        label: "Kafka Pipelines (UnTrade)",
        text: "Event-driven pipelines boosting throughput 600x.",
        metric: "600x throughput",
      },
      {
        label: "CQRS + Elasticsearch (UnTrade)",
        text: "Read/write split cutting latency from 5s to 200ms.",
        metric: "5s → 200ms",
      },
    ],
    tech: ["Apache Kafka", "Elasticsearch", "CQRS", "Redis", "Node.js", "WebSockets", "Event-Driven"],
  },
  demons: {
    company: "DeMons",
    subtitle: "Decentralised Monsters · Web3 Gaming & NFTs",
    role: "Backend Developer",
    location: "Rajasthan, India",
    period: "Nov 2021 – Nov 2022",
    badge: "WEB3",
    summary: "Scalable Web3 APIs & high-volume NFT launch backend.",
    highlights: [
      {
        label: "Core APIs",
        text: "User profiles, transactions & admin tooling.",
        metric: "REST APIs",
      },
      {
        label: "NFT Launch Infra",
        text: "High-volume on-chain transactions & launch revenue.",
        metric: "Web3 Scale",
      },
    ],
    tech: ["Node.js", "Express.js", "Ethers.js", "TronWeb", "Smart Contracts", "SQL / MongoDB"],
  },
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "languages",
    label: "Languages",
    shortLabel: "LANG",
    color: "#f59e0b",
    icon: "Code2",
    items: ["TypeScript", "JavaScript", "Python"],
  },
  {
    id: "fullstack",
    label: "Frontend & Backend",
    shortLabel: "STACK",
    color: "#38bdf8",
    icon: "Layers",
    items: ["React.js", "Node.js", "Deno", "Express.js", "Nest.js", "FastAPI", "Hono"],
  },
  {
    id: "ai-arch",
    label: "AI Architectures",
    shortLabel: "AI ARCH",
    color: "#a78bfa",
    icon: "BrainCircuit",
    items: [
      "RAG",
      "Autonomous Agents",
      "Multi-node AI Pipelines",
      "Context Engineering",
      "Semantic Search",
      "MCP",
      "LLM-Grounded Validation",
      "Memory Management",
      "Human-in-the-loop",
    ],
  },
  {
    id: "ai-fw",
    label: "AI Frameworks",
    shortLabel: "AGENTS",
    color: "#c084fc",
    icon: "Workflow",
    items: ["LangChain", "LangGraph", "DeepAgents", "PocketFlow"],
  },
  {
    id: "ai-tools",
    label: "AI Tools",
    shortLabel: "TOOLS",
    color: "#f472b6",
    icon: "Sparkles",
    items: ["GitHub Copilot", "Claude Code", "Google AntiGravity", "Agent Skills"],
  },
  {
    id: "db",
    label: "Databases / Vectors",
    shortLabel: "DATA",
    color: "#34d399",
    icon: "Database",
    items: ["Elasticsearch", "Redis", "SQL", "MongoDB", "Qdrant", "Pinecone"],
  },
  {
    id: "devops",
    label: "DevOps / Cloud",
    shortLabel: "CLOUD",
    color: "#60a5fa",
    icon: "Cloud",
    items: ["Git", "Nginx", "CI/CD", "Docker", "GCP", "AWS", "Kubernetes", "Jenkins", "GitHub Actions"],
  },
  {
    id: "messaging",
    label: "Messaging & Events",
    shortLabel: "EVENTS",
    color: "#fb923c",
    icon: "Radio",
    items: ["Apache Kafka", "BullMQ", "RabbitMQ", "FCM", "WebSockets", "Event-Driven Systems"],
  },
  {
    id: "web3",
    label: "Web3 / Blockchain",
    shortLabel: "WEB3",
    color: "#2dd4bf",
    icon: "Hexagon",
    items: ["TronWeb", "Ethers.js", "Smart Contract Integration"],
  },
];

export const MAP_COLS = 64;
export const MAP_ROWS = 48;
export const TILE_SIZE = 16;
export const TILE_SCALE = 3;

export const ZONES: ZoneDefinition[] = [
  {
    id: "hub",
    shortName: "ABOUT",
    title: "About Me HQ",
    subtitle: "Bio, Story, Chittorgarh Roots & Focus",
    kind: "hub",
    hotkey: "0",
    accent: "#38bdf8",
    badgeColor: "#0284c7",
    tileX: 28,
    tileY: 23,
    bounds: { x: 22, y: 18, w: 12, h: 10 },
    spawnTile: { x: 28, y: 26 },
    promptLabel: "Enter About Me HQ",
    headlineMetric: "KETAN JAKHAR",
    toastLine: "AI-enabled builder — story, principles & Chittorgarh roots",
  },
  {
    id: "work",
    shortName: "WORK",
    title: "Work HQ",
    subtitle: "5 Roles · Sephora, DashClicks, ResourcePlan, ZeltaLabs, DeMons",
    kind: "experience",
    hotkey: "1",
    accent: "#a78bfa",
    badgeColor: "#7c3aed",
    tileX: 10,
    tileY: 9,
    bounds: { x: 4, y: 4, w: 12, h: 10 },
    spawnTile: { x: 10, y: 12 },
    promptLabel: "Enter Work HQ",
    headlineMetric: "5+ YRS · 5 ROLES",
    toastLine: "Step inside to explore all 5 companies Ketan worked with!",
  },
  {
    id: "skills",
    shortName: "SKILLS",
    title: "Skills Lab",
    subtitle: "9 Interactive Tech Terminals · AI to Cloud",
    kind: "skills",
    hotkey: "2",
    accent: "#38bdf8",
    badgeColor: "#0284c7",
    tileX: 21,
    tileY: 9,
    bounds: { x: 16, y: 4, w: 11, h: 10 },
    spawnTile: { x: 21, y: 12 },
    promptLabel: "Enter Skills Lab",
    headlineMetric: "9 TECH DOMAINS",
    toastLine: "Languages, AI Agents, RAG, Vector DBs, Cloud & Web3",
  },
  {
    id: "projects",
    shortName: "PROJECTS",
    title: "Projects Studio",
    subtitle: "Side Projects, Agent Blueprints & Builds",
    kind: "experience",
    hotkey: "3",
    accent: "#f472b6",
    badgeColor: "#db2777",
    tileX: 37,
    tileY: 9,
    bounds: { x: 32, y: 4, w: 11, h: 10 },
    spawnTile: { x: 37, y: 12 },
    promptLabel: "Enter Projects Studio",
    headlineMetric: "LAB BUILDS",
    toastLine: "Walk the gallery to inspect side projects & repos",
  },
  {
    id: "arcade",
    shortName: "ARCADE",
    title: "Arcade Hall · Mini Games",
    subtitle: "Bug Squasher · Kafka Catch · AI Stack Match",
    kind: "hub",
    hotkey: "4",
    accent: "#ec4899",
    badgeColor: "#be185d",
    tileX: 49,
    tileY: 9,
    bounds: { x: 43, y: 4, w: 12, h: 10 },
    spawnTile: { x: 49, y: 12 },
    promptLabel: "Enter Arcade Hall",
    headlineMetric: "3 MINI GAMES",
    toastLine: "Play Bug Squasher, Kafka Catch & AI Stack Match inside!",
  },
  {
    id: "education",
    shortName: "EDUCATION",
    title: "Education Hall",
    subtitle: "B.Tech CCE · LNMIIT (2019–2023)",
    kind: "education",
    hotkey: "5",
    accent: "#ef4444",
    badgeColor: "#dc2626",
    tileX: 11,
    tileY: 23,
    bounds: { x: 4, y: 18, w: 14, h: 10 },
    spawnTile: { x: 11, y: 26 },
    promptLabel: "Enter Education Hall",
    headlineMetric: "B.TECH CCE 2019–23",
    toastLine: "The LNM Institute of Information Technology",
  },
  {
    id: "hobbies",
    shortName: "HOBBIES",
    title: "Hobbies & Chai Lounge",
    subtitle: "Interests, Fun Facts & Coffee/Chai Bar",
    kind: "hub",
    hotkey: "6",
    accent: "#fb923c",
    badgeColor: "#ea580c",
    tileX: 39,
    tileY: 23,
    bounds: { x: 34, y: 18, w: 12, h: 10 },
    spawnTile: { x: 39, y: 26 },
    promptLabel: "Enter Hobbies Lounge",
    headlineMetric: "CHAI & LIFE",
    toastLine: "Step inside for hobbies, fun facts & a speed boost!",
  },
  {
    id: "contact",
    shortName: "CONTACT",
    title: "Contact Hub",
    subtitle: "Consulting & Freelance · Email · Phone · Form",
    kind: "contact",
    hotkey: "7",
    accent: "#10b981",
    badgeColor: "#059669",
    tileX: 29,
    tileY: 38,
    bounds: { x: 22, y: 33, w: 16, h: 10 },
    spawnTile: { x: 29, y: 35 },
    promptLabel: "Enter Contact Hub",
    headlineMetric: "CONSULTING & FREELANCE",
    toastLine: "Not full-time — reach out for consulting & freelance gigs!",
  },
];

export const EXPLORABLE_ZONE_IDS: ZoneId[] = ZONES.filter((z) => z.id !== "hub").map((z) => z.id);

export const ZONE_MAP: Record<ZoneId, ZoneDefinition> = ZONES.reduce(
  (acc, z) => {
    acc[z.id] = z;
    return acc;
  },
  {} as Record<ZoneId, ZoneDefinition>
);

export const NPCS: NpcDefinition[] = [
  {
    id: "work-guide",
    name: "Work Info",
    role: "Career Guide",
    tileX: 14,
    tileY: 12,
    color: "#a78bfa",
    accent: "#f8fafc",
    greeting: "Fullstack AI Engineer at SEPHORA.",
    lines: [
      "Ketan is currently a Fullstack AI Engineer at SEPHORA (San Francisco, Remote). Previously, he built AI integrations at DashClicks.",
      "Step inside Work HQ to explore all 5 companies Ketan worked with.",
      "Walk into the 3 red Jira bug sprites outside to test the automated triage agent!",
    ],
    linkedZoneId: "work",
  },
  {
    id: "skills-guide",
    name: "Skills Guide",
    role: "Tech Stack",
    tileX: 24,
    tileY: 12,
    color: "#38bdf8",
    accent: "#34d399",
    greeting: "All 9 tech domains inside!",
    lines: [
      "Walk right into Skills Lab to browse TypeScript, Python, React, Node.js, LangGraph, Qdrant, Docker, Kafka, and Web3.",
    ],
    linkedZoneId: "skills",
  },
  {
    id: "projects-guide",
    name: "Projects",
    role: "Build Gallery",
    tileX: 34,
    tileY: 12,
    color: "#f472b6",
    accent: "#fbbf24",
    greeting: "Curious what Ketan ships?",
    lines: [
      "Enter Projects Studio for side projects, AI agent blueprints, and live builds — or jump to /projects anytime!",
    ],
    linkedZoneId: "projects",
  },
  {
    id: "arcade-host",
    name: "Arcade",
    role: "Mini Games",
    tileX: 46,
    tileY: 12,
    color: "#ec4899",
    accent: "#38bdf8",
    greeting: "Ready player one?",
    lines: [
      "Step inside the Arcade Hall right here to play 3 custom portfolio mini-games with saved high scores!",
    ],
    linkedZoneId: "arcade",
  },
  {
    id: "campus-guide",
    name: "Campus Info",
    role: "LNMIIT 2019–23",
    tileX: 14,
    tileY: 26,
    color: "#ef4444",
    accent: "#fbbf24",
    greeting: "B.Tech CCE · 2019–2023",
    lines: [
      "Step inside Education Hall to see Ketan's degree highlights and how he started building production APIs during undergrad.",
    ],
    linkedZoneId: "education",
  },
  {
    id: "hobbies-host",
    name: "Lounge Host",
    role: "Chai & Life",
    tileX: 42,
    tileY: 26,
    color: "#fb923c",
    accent: "#fde047",
    greeting: "Take a breather!",
    lines: [
      "Inside Hobbies Lounge you'll find Ketan's interests, fun facts, mini games, and a chai bar with a speed boost!",
    ],
    linkedZoneId: "hobbies",
  },
  {
    id: "chai-master",
    name: "Contact Desk",
    role: "Say Hello",
    tileX: 33,
    tileY: 35,
    color: "#10b981",
    accent: "#fbbf24",
    greeting: "Open to consulting & freelance gigs.",
    lines: [
      "Inside Contact Hub you'll find the message desk, CV kiosk, direct email/phone/WhatsApp links, and a chai speed boost!",
      "Ketan is based in Chittorgarh, Rajasthan and currently works as a Fullstack AI Engineer at SEPHORA (not seeking full-time jobs).",
    ],
    linkedZoneId: "contact",
  },
];

export const RAG_PRESETS: RagPreset[] = [
  {
    id: "scale",
    question: "What's Ketan's biggest backend scale win?",
    intent: "metrics.backend_scale",
    vectorMatches: ["zeltalabs.kafka (0.97)", "zeltalabs.cqrs (0.95)", "zeltalabs.untrade (0.93)"],
    answer:
      "At ZeltaLabs (UnTrade), Ketan led backend engineering handling $4M+ in assets and 28,000+ users, built Kafka event-driven pipelines that boosted throughput by 600x, and implemented CQRS + Elasticsearch to slash latency from 5s down to 200ms.",
    sourceZone: "work",
  },
  {
    id: "rag",
    question: "How does Ketan build production AI & RAG?",
    intent: "architecture.rag_agents",
    vectorMatches: ["dashclicks.rag (0.98)", "dashclicks.ai_pipeline (0.96)", "sephora.agents (0.92)"],
    answer:
      "At DashClicks, he architected a Gemini + Docusaurus RAG platform generating 100,000+ lines of docs for 15+ Node.js microservices at 95% semantic accuracy, backed by multi-node AI pipelines and GitHub Actions LLM-grounded validation (-95% drift).",
    sourceZone: "work",
  },
  {
    id: "current",
    question: "What is Ketan building right now?",
    intent: "experience.current_role",
    vectorMatches: ["sephora.consult (0.97)", "sephora.jira_agent (0.95)", "dashclicks.ai (0.91)"],
    answer:
      "He is a Fullstack AI Engineer at SEPHORA (SF, Remote), architecting AI personalization across CMS/e-commerce catalogs, autonomous internal workflow agents, and an automated TypeScript/Node.js Jira bug triage & resolution agent. Previously, he built RAG documentation pipelines at DashClicks.",
    sourceZone: "work",
  },
  {
    id: "voice",
    question: "Has he shipped AI voice or media automation?",
    intent: "experience.voice_multimedia",
    vectorMatches: ["resourceplan.engagex (0.96)", "resourceplan.vapi (0.95)", "resourceplan.capitalx (0.90)"],
    answer:
      "Yes! At ResourcePlan, Ketan architected EngagexAI (+80% multimedia processing efficiency), integrated Vapi AI voice agents with Azure, OpenAI, Eleven Labs, and Deepgram, and scaled CapitalxAI to 65,000+ contacts while saving ~$1,000/month.",
    sourceZone: "work",
  },
];
