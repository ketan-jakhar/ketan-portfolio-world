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
  hudName: "Ketan Jakhar",
  worldName: "Ketan's World",
  title: "Fullstack AI Engineer",
  tagline: "AI builder at heart — strong on backend scale, sharp on design and product.",
  currentCompany: "SEPHORA",
  currentRoleLabel: "Fullstack AI Engineer · Sephora",
  hometown: "Chittorgarh, Rajasthan, India",
  shortLocation: "Chittorgarh, Rajasthan",
  cityStory: "An interactive way to browse my background, services, and work.",
  availability: "Open to consulting & freelance",
  availabilityShort: "Consulting",
  availabilityDetail: "Available for consulting and freelance projects.",
  phone: "+91 94617 21651",
  phoneHref: "tel:+919461721651",
  whatsappHref: "https://wa.me/919461721651?text=Hi%20Ketan%2C%20I%20saw%20your%20portfolio!",
  email: "ketanjakhar29@gmail.com",
  github: "https://github.com/ketan-jakhar",
  githubHandle: "github.com/ketan-jakhar",
  linkedin: "https://www.linkedin.com/in/ketan-jakhar-841282191",
  linkedinHandle: "ketan-jakhar-841282191",
  summary:
    "Fullstack AI Engineer at Sephora with 5+ years turning ideas into production software — from AI agents and high-scale backends to clean, thoughtful interfaces. Comfortable owning architecture, design direction, and product trade-offs end to end.",
  personalBio:
    "Building AI systems, scalable backends, and the products around them.",
  services: [
    {
      title: "Backend & APIs",
      desc: "Node.js, TypeScript, Python, queues, and cloud.",
    },
    {
      title: "AI & automation",
      desc: "Internal tools and workflows that save time.",
    },
    {
      title: "Frontend & product",
      desc: "Clean UIs, flows, and design decisions.",
    },
    {
      title: "MVPs & advisory",
      desc: "Fast prototypes and architecture reviews.",
    },
  ],
  achievements: [
    "Built Sephora's catalog, CMS, and internal Jira automation workflows.",
    "Scaled UnTrade's backend to 28K+ users and $4M+ in managed assets.",
    "Led backend & cloud at ResourcePlan, powering 65K+ contacts.",
    "Automated ops and billing workflows at DashClicks and ResourcePlan.",
  ],
  philosophy: [
    {
      title: "Product first",
      desc: "Understand the business need before picking tools.",
    },
    {
      title: "Simple & readable",
      desc: "Clear code and UI beat unnecessary complexity.",
    },
    {
      title: "Fast with AI",
      desc: "Use modern AI tools to iterate quickly without cutting corners.",
    },
  ],
  nowFocus: [
    "Fullstack engineering & workflow tools at Sephora",
    "Taking consulting and freelance product builds",
    "Exploring better ways to blend engineering and design",
  ],
  hudBars: [
    { id: "ai", label: "Core", value: 95, text: "AI & Backend", color: "#0ea5e9", detail: "AI agents, APIs, event pipelines, databases, and automation" },
    { id: "build", label: "Extra", value: 88, text: "Product & UI", color: "#f472b6", detail: "Frontend builds, creative direction, and product thinking" },
    { id: "exp", label: "Exp", value: 84, text: "5+ yrs", color: "#10b981", detail: "5+ years across 5 companies (Nov 2021 – Present)" },
  ],
  tickerMetrics: [
    { value: "Internal bots", label: "CATALOG & JIRA WORKFLOWS", company: "SEPHORA (Now)" },
    { value: "100K+", label: "DOCS GENERATED", company: "DashClicks" },
    { value: "95%", label: "RETRIEVAL ACCURACY", company: "DashClicks" },
    { value: "80%", label: "TIME SAVED", company: "EngagexAI · ResourcePlan" },
    { value: "65K+", label: "CONTACTS HANDLED", company: "CapitalxAI · ResourcePlan" },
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
      "Core focus on systems, networking, and backend engineering",
      "Started shipping production APIs during undergrad in 2021",
      "Progressed from backend developer to lead and fullstack roles",
    ],
  },
  funFacts: [
    "Based in Chittorgarh, Rajasthan",
    "Graduated in CCE from LNMIIT (2023)",
    "Worked across e-commerce, SaaS, fintech, media, and Web3",
    "This map and its sprites are drawn directly in code",
  ],
};

// Honest, plain-language summary of notable work & personal builds
export const SIDE_PROJECTS: SideProject[] = [
  {
    id: "ketan-city-world",
    title: "This Walkable Portfolio",
    tagline: "Interactive city built in Next.js and Phaser",
    description: "A browsable portfolio you can walk through on desktop or mobile, with classic pages alongside the map.",
    status: "LIVE",
    category: "Full-Stack",
    tech: ["Next.js", "TypeScript", "Phaser 3", "Zustand", "Tailwind CSS"],
    link: "https://github.com/ketan-jakhar",
    highlight: "Drawn in code with no image bundles",
  },
  {
    id: "agent-triage-blueprint",
    title: "Bug Triage Workflow",
    tagline: "Automated Jira sorting and draft suggestions",
    description: "Reads incoming tickets, groups common failures, and drafts notes for engineers to review before closing.",
    status: "ACTIVE",
    category: "AI Agents",
    tech: ["TypeScript", "Node.js", "LangGraph", "MCP"],
    link: "https://github.com/ketan-jakhar",
    highlight: "Human review before every action",
  },
  {
    id: "rag-docs-sync",
    title: "Docs Sync Pipeline",
    tagline: "Keeps service documentation close to pull requests",
    description: "Searches internal docs and flags outdated pages automatically through GitHub Actions checks.",
    status: "OPEN SOURCE",
    category: "RAG & Tools",
    tech: ["Gemini AI", "Qdrant", "Docusaurus", "GitHub Actions"],
    link: "https://github.com/ketan-jakhar",
    highlight: "Cut documentation drift during releases",
  },
  {
    id: "voice-ai-sandbox",
    title: "Voice Call Router",
    tagline: "Fallback switching across speech providers",
    description: "Routes live audio between transcription and voice services with quick failover when a provider stalls.",
    status: "CONCEPT",
    category: "Developer Experience",
    tech: ["Node.js", "Python", "Vapi", "Deepgram", "WebSockets"],
    link: "https://github.com/ketan-jakhar",
    highlight: "Hot-swaps providers mid-setup",
  },
];

// Personal interests written naturally
export const HOBBIES: HobbyItem[] = [
  {
    id: "chittorgarh-roots",
    title: "Road trips & forts",
    emoji: "🗺️",
    description: "Exploring Rajasthan highways and old architecture around Chittorgarh.",
    tag: "Travel",
  },
  {
    id: "retro-games",
    title: "City & classic games",
    emoji: "🎮",
    description: "Top-down worlds, arcades, and simple browser games.",
    tag: "Games",
  },
  {
    id: "system-design",
    title: "Reading postmortems",
    emoji: "📖",
    description: "How teams debug queues, caches, and unexpected traffic spikes.",
    tag: "Learning",
  },
  {
    id: "chai",
    title: "Masala chai",
    emoji: "☕",
    description: "Ginger-cardamom chai while sketching ideas or reviewing PRs.",
    tag: "Daily",
  },
  {
    id: "open-source-curiosity",
    title: "Tinkering on small tools",
    emoji: "🛠️",
    description: "Tiny scripts and clean interfaces that save a few minutes each day.",
    tag: "Side work",
  },
  {
    id: "ai-tinkering",
    title: "Automation experiments",
    emoji: "⚙️",
    description: "Testing practical ways to speed up repetitive engineering chores.",
    tag: "Curiosity",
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
    summary: "Catalog, CMS, and internal workflow tools.",
    highlights: [
      {
        label: "Catalog & CMS",
        text: "Built smarter discovery and personalization features for product pages.",
      },
      {
        label: "Internal workflows",
        text: "Automated repetitive operations with human-reviewed assistants.",
      },
      {
        label: "Jira triage",
        text: "Node.js and TypeScript helper that sorts bugs and drafts initial context.",
      },
    ],
    tech: ["TypeScript", "Node.js", "React.js", "Autonomous Agents", "MCP", "CMS & E-commerce"],
  },
  dashclicks: {
    company: "DashClicks",
    subtitle: "Agency SaaS Platform",
    role: "Backend Engineer (AI Integrations)",
    location: "Remote",
    period: "Jan 2025 – Oct 2025",
    badge: "PREVIOUS",
    summary: "Docs search, PR sync checks, and Stripe billing.",
    highlights: [
      {
        label: "Docs & search",
        text: "Built internal documentation search across 15+ Node.js services.",
      },
      {
        label: "Release sync",
        text: "Automated GitHub Actions checks so docs stayed aligned with PRs.",
      },
      {
        label: "Payments & database",
        text: "Added Stripe wallets (Apple/Google Pay) and upgraded MongoDB to v8.",
      },
    ],
    tech: ["Google Gemini AI", "PocketFlow", "RAG", "TypeScript", "Node.js", "Docusaurus", "GitHub Actions", "Stripe", "MongoDB v8", "Qdrant"],
  },
  resourceplan: {
    company: "ResourcePlan",
    subtitle: "Marketing & Fundraising Tools",
    role: "Lead Backend Developer",
    location: "Rajasthan, India",
    period: "Feb 2024 – Dec 2024",
    badge: "LEAD",
    summary: "Backend and cloud lead across two products.",
    highlights: [
      {
        label: "EngagexAI",
        text: "Automated media processing steps to speed up campaign prep.",
        metric: "+80% faster",
      },
      {
        label: "Voice calling",
        text: "Integrated Vapi with Azure, OpenAI, Eleven Labs, and Deepgram.",
      },
      {
        label: "CapitalxAI",
        text: "Scaled the CRM backend and trimmed monthly hosting costs.",
        metric: "65K+ contacts · ~$1K/mo saved",
      },
    ],
    tech: ["Node.js", "Python", "Vapi", "OpenAI", "Azure", "Eleven Labs", "Deepgram", "Docker", "AWS/GCP"],
  },
  zeltalabs: {
    company: "ZeltaLabs",
    subtitle: "Fintech & Trading (UnTrade)",
    role: "Backend Developer",
    location: "Rajasthan, India",
    period: "Dec 2022 – Feb 2024",
    badge: "SCALE",
    summary: "Core backend and event pipelines for UnTrade.",
    highlights: [
      {
        label: "UnTrade platform",
        text: "Maintained trading APIs serving 28K+ users and $4M+ in assets.",
        metric: "$4M+ · 28K+ users",
      },
      {
        label: "Kafka pipelines",
        text: "Reworked message processing to boost throughput dramatically.",
        metric: "600x throughput",
      },
      {
        label: "CQRS + Elasticsearch",
        text: "Split reads and writes to drop search latency significantly.",
        metric: "5s → 200ms",
      },
    ],
    tech: ["Apache Kafka", "Elasticsearch", "CQRS", "Redis", "Node.js", "WebSockets", "Event-Driven"],
  },
  demons: {
    company: "DeMons",
    subtitle: "Web3 Gaming & NFTs",
    role: "Backend Developer",
    location: "Rajasthan, India",
    period: "Nov 2021 – Nov 2022",
    badge: "WEB3",
    summary: "User APIs and launch traffic handling.",
    highlights: [
      {
        label: "Core APIs",
        text: "Profiles, wallet activity, and admin endpoints.",
      },
      {
        label: "Launch traffic",
        text: "Handled burst minting traffic and on-chain status tracking.",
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
    shortName: "About",
    title: "About Me",
    subtitle: "Background, bio & what I work on",
    kind: "hub",
    hotkey: "0",
    accent: "#38bdf8",
    badgeColor: "#0284c7",
    tileX: 13,
    tileY: 35,
    bounds: { x: 8, y: 33, w: 10, h: 9 },
    spawnTile: { x: 31, y: 27 },
    promptLabel: "Enter About Me",
    headlineMetric: "Start",
    toastLine: "Walk around the square or open the Guide anytime.",
  },
  {
    id: "work",
    shortName: "Work",
    title: "Work",
    subtitle: "Past roles and recent teams",
    kind: "experience",
    hotkey: "1",
    accent: "#a78bfa",
    badgeColor: "#7c3aed",
    tileX: 12,
    tileY: 11,
    bounds: { x: 6, y: 5, w: 12, h: 9 },
    spawnTile: { x: 12, y: 12 },
    promptLabel: "Enter Work",
    headlineMetric: "5 roles",
    toastLine: "Recent teams downstairs, earlier work upstairs.",
  },
  {
    id: "skills",
    shortName: "Skills",
    title: "Skills",
    subtitle: "Languages, frameworks, data & cloud",
    kind: "skills",
    hotkey: "2",
    accent: "#38bdf8",
    badgeColor: "#0284c7",
    tileX: 31,
    tileY: 11,
    bounds: { x: 26, y: 5, w: 11, h: 9 },
    spawnTile: { x: 31, y: 12 },
    promptLabel: "Enter Skills",
    headlineMetric: "Stack",
    toastLine: "Check the screens inside to browse by area.",
  },
  {
    id: "projects",
    shortName: "Projects",
    title: "Projects",
    subtitle: "Selected builds & experiments",
    kind: "experience",
    hotkey: "3",
    accent: "#f472b6",
    badgeColor: "#db2777",
    tileX: 48,
    tileY: 11,
    bounds: { x: 43, y: 5, w: 11, h: 9 },
    spawnTile: { x: 48, y: 12 },
    promptLabel: "Enter Projects",
    headlineMetric: "Builds",
    toastLine: "A closer look at a few things I've built.",
  },
  {
    id: "arcade",
    shortName: "Arcade",
    title: "Arcade",
    subtitle: "Snake, Brick Breaker & Memory Match",
    kind: "hub",
    hotkey: "4",
    accent: "#ec4899",
    badgeColor: "#be185d",
    tileX: 50,
    tileY: 26,
    bounds: { x: 44, y: 20, w: 12, h: 9 },
    spawnTile: { x: 50, y: 27 },
    promptLabel: "Enter Arcade",
    headlineMetric: "Games",
    toastLine: "Three quick classic games inside.",
  },
  {
    id: "education",
    shortName: "Education",
    title: "Education",
    subtitle: "B.Tech CCE · LNMIIT (2019–2023)",
    kind: "education",
    hotkey: "5",
    accent: "#ef4444",
    badgeColor: "#dc2626",
    tileX: 12,
    tileY: 26,
    bounds: { x: 7, y: 20, w: 11, h: 9 },
    spawnTile: { x: 12, y: 27 },
    promptLabel: "Enter Education",
    headlineMetric: "Degree",
    toastLine: "The LNM Institute of Information Technology.",
  },
  {
    id: "hobbies",
    shortName: "Hobbies",
    title: "Hobbies",
    subtitle: "Life outside code",
    kind: "hub",
    hotkey: "6",
    accent: "#fb923c",
    badgeColor: "#ea580c",
    tileX: 49,
    tileY: 35,
    bounds: { x: 44, y: 33, w: 11, h: 9 },
    spawnTile: { x: 49, y: 34 },
    promptLabel: "Enter Hobbies",
    headlineMetric: "Off-work",
    toastLine: "Interests, quick facts, and a cup of chai.",
  },
  {
    id: "contact",
    shortName: "Contact",
    title: "Contact",
    subtitle: "Send a message or grab my résumé",
    kind: "contact",
    hotkey: "7",
    accent: "#10b981",
    badgeColor: "#059669",
    tileX: 31,
    tileY: 35,
    bounds: { x: 26, y: 33, w: 11, h: 9 },
    spawnTile: { x: 31, y: 34 },
    promptLabel: "Enter Contact",
    headlineMetric: "Hello",
    toastLine: "Open for consulting & freelance work.",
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
    name: "Reception",
    role: "Work",
    tileX: 15,
    tileY: 12,
    color: "#a78bfa",
    accent: "#f8fafc",
    greeting: "Hey! Work history is right inside.",
    lines: [
      "Recent roles are on the ground floor. Walk up the stairs inside to see earlier work.",
    ],
    linkedZoneId: "work",
  },
  {
    id: "skills-guide",
    name: "Lab Desk",
    role: "Skills",
    tileX: 34,
    tileY: 12,
    color: "#38bdf8",
    accent: "#34d399",
    greeting: "Tools & languages live in here.",
    lines: [
      "Step inside to browse the stack by category.",
    ],
    linkedZoneId: "skills",
  },
  {
    id: "projects-guide",
    name: "Gallery",
    role: "Projects",
    tileX: 46,
    tileY: 12,
    color: "#f472b6",
    accent: "#fbbf24",
    greeting: "A few builds worth looking at.",
    lines: [
      "Walk inside to check out summaries and GitHub links.",
    ],
    linkedZoneId: "projects",
  },
  {
    id: "arcade-host",
    name: "Arcade",
    role: "Games",
    tileX: 47,
    tileY: 27,
    color: "#ec4899",
    accent: "#38bdf8",
    greeting: "Want a quick break?",
    lines: [
      "Snake, Brick Breaker, and Memory Match are inside.",
    ],
    linkedZoneId: "arcade",
  },
  {
    id: "campus-guide",
    name: "Campus",
    role: "Education",
    tileX: 15,
    tileY: 27,
    color: "#ef4444",
    accent: "#fbbf24",
    greeting: "LNMIIT, 2019–2023.",
    lines: [
      "Step in for degree details and Ketan's first role during college.",
    ],
    linkedZoneId: "education",
  },
  {
    id: "hobbies-host",
    name: "Cafe Host",
    role: "Hobbies",
    tileX: 47,
    tileY: 34,
    color: "#fb923c",
    accent: "#fde047",
    greeting: "Come on in.",
    lines: [
      "Grab a quick chai or read a bit about life outside work.",
    ],
    linkedZoneId: "hobbies",
  },
  {
    id: "chai-master",
    name: "Front Desk",
    role: "Contact",
    tileX: 34,
    tileY: 34,
    color: "#10b981",
    accent: "#fbbf24",
    greeting: "Want to get in touch?",
    lines: [
      "The contact form, email, phone, and résumé download are right inside.",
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
      "At DashClicks, he built documentation search and GitHub Actions sync workflows across 15+ Node.js microservices so docs stayed current with code changes.",
    sourceZone: "work",
  },
  {
    id: "current",
    question: "What is Ketan building right now?",
    intent: "experience.current_role",
    vectorMatches: ["sephora.consult (0.97)", "sephora.jira_agent (0.95)", "dashclicks.ai (0.91)"],
    answer:
      "He is a Fullstack AI Engineer at Sephora working remotely from Chittorgarh, building catalog/CMS features and internal workflow automation.",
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
