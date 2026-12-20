"use client";

import {
  Blocks,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  Flame,
  GitBranch,
  Layers,
  Network,
  Plug,
  Radio,
  Search,
  Sparkles,
  UserCheck,
  Workflow,
  Zap,
} from "lucide-react";

interface LogoSpec {
  bg?: string;
  color: string;
  glyph: React.ReactNode;
}

function Svg({
  children,
  viewBox = "0 0 24 24",
  className = "w-3.5 h-3.5",
}: {
  children: React.ReactNode;
  viewBox?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox={viewBox}
      className={`${className} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const LOGO_MAP: Record<string, LogoSpec> = {
  // Languages
  typescript: {
    color: "#3178c6",
    glyph: (
      <Svg>
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178c6" />
        <text x="12" y="16.5" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800" fontFamily="sans-serif">
          TS
        </text>
      </Svg>
    ),
  },
  javascript: {
    color: "#eab308",
    glyph: (
      <Svg>
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#f7df1e" />
        <text x="12.5" y="16.5" textAnchor="middle" fill="#1e293b" fontSize="10.5" fontWeight="800" fontFamily="sans-serif">
          JS
        </text>
      </Svg>
    ),
  },
  python: {
    color: "#3776ab",
    glyph: (
      <Svg>
        <path
          d="M11.9 2.5C7.9 2.5 8.1 4.2 8.1 4.2v2.4h4v.9H6.5S3 7.1 3 11.1c0 4 3 3.8 3 3.8h1.8v-2.1s-.1-3 3-3h4.2s2.8 0 2.8-2.7V4.9s.4-2.4-5.9-2.4z"
          fill="#3776ab"
        />
        <circle cx="9.8" cy="4.9" r="0.9" fill="#fff" />
        <path
          d="M12.1 21.5c4 0 3.8-1.7 3.8-1.7v-2.4h-4v-.9h5.6s3.5.4 3.5-3.6c0-4-3-3.8-3-3.8h-1.8v2.1s.1 3-3 3H9s-2.8 0-2.8 2.7v2.2s-.4 2.4 5.9 2.4z"
          fill="#ffd43b"
        />
        <circle cx="14.2" cy="19.1" r="0.9" fill="#fff" />
      </Svg>
    ),
  },

  // Frontend & Backend
  "react.js": {
    color: "#06b6d4",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="2.1" fill="#06b6d4" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#06b6d4" strokeWidth="1.6" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#06b6d4" strokeWidth="1.6" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#06b6d4" strokeWidth="1.6" transform="rotate(120 12 12)" />
      </Svg>
    ),
  },
  "node.js": {
    color: "#22c55e",
    glyph: (
      <Svg>
        <path d="M12 2.2 20.6 7v10L12 21.8 3.4 17V7L12 2.2z" fill="#339933" />
        <text x="12" y="15.3" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
          JS
        </text>
      </Svg>
    ),
  },
  deno: {
    color: "#64748b",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="9.5" fill="#111827" stroke="#94a3b8" strokeWidth="1.2" />
        <path d="M8.2 15.8c0-3.7 1.6-6.9 4.5-6.9 1.6 0 2.7.9 3.1 2.2l1.6.5-1.1 1.7c-.2 2.1-1.3 4.2-3.5 4.2H8.2v-1.7z" fill="#fff" />
        <circle cx="13.2" cy="10.8" r="0.8" fill="#111827" />
      </Svg>
    ),
  },
  "express.js": {
    color: "#64748b",
    glyph: (
      <Svg>
        <rect x="2" y="3" width="20" height="18" rx="4" fill="#334155" />
        <text x="12" y="15.5" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700" fontFamily="monospace">
          ex
        </text>
      </Svg>
    ),
  },
  "nest.js": {
    color: "#e0234e",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="9.5" fill="#e0234e" />
        <path d="M7.5 16.5V8l9 8.5V8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
  fastapi: {
    color: "#009688",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="9.5" fill="#009688" />
        <path d="M13 5.5 7.5 13h4l-.5 5.5L16.5 11h-4l.5-5.5z" fill="#fff" />
      </Svg>
    ),
  },
  hono: {
    color: "#f97316",
    glyph: (
      <Svg>
        <path d="M12.5 2.5C15.5 6 18 8.8 18 13a6 6 0 1 1-12 0c0-2.5 1.3-4.6 3-6.2-.2 1.8.8 2.8 1.5 3.1.2-2.8 1.1-5.1 2-7.4z" fill="#f97316" />
        <path d="M12 19a3 3 0 0 0 3-3c0-1.6-1-2.8-2-3.9-.6 1-1.3 1.5-1.8 1.7-.3-.9-.3-1.4-.2-2-.9 1.1-2 2.4-2 4.2a3 3 0 0 0 3 3z" fill="#fde047" />
      </Svg>
    ),
  },
  "next.js": {
    color: "#0f172a",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="9.5" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
        <path d="M8.5 16.5v-9l8.5 11" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15.5 7.5v5.5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
      </Svg>
    ),
  },
  "tailwind css": {
    color: "#06b6d4",
    glyph: (
      <Svg>
        <path
          d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3C13.4 10.8 14.5 12 17 12c2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6zM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3C8.4 16.8 9.5 18 12 18c2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C10.6 13.2 9.5 12 7 12z"
          fill="#38bdf8"
        />
      </Svg>
    ),
  },
  phaser: {
    color: "#ec4899",
    glyph: <img src="/technology-logos/phaser.png" alt="" className="w-3.5 h-3.5 object-contain shrink-0" />,
  },
  zustand: {
    color: "#a855f7",
    glyph: <Layers className="w-3.5 h-3.5 text-purple-500 shrink-0" />,
  },

  // AI Frameworks & Models
  langchain: {
    color: "#10b981",
    glyph: (
      <Svg>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#1c3c3c" />
        <path d="M8.5 14.5a3 3 0 0 1 0-4.2l2-2a3 3 0 0 1 4.2 4.2" stroke="#2dd4bf" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M15.5 9.5a3 3 0 0 1 0 4.2l-2 2a3 3 0 0 1-4.2-4.2" stroke="#4ade80" strokeWidth="1.9" strokeLinecap="round" />
      </Svg>
    ),
  },
  langgraph: {
    color: "#a855f7",
    glyph: (
      <Svg>
        <circle cx="6.5" cy="7" r="2.7" fill="#a855f7" />
        <circle cx="17.5" cy="7" r="2.7" fill="#38bdf8" />
        <circle cx="12" cy="17.5" r="2.7" fill="#34d399" />
        <path d="M9 7h6M7.9 9.4l2.7 5.6M16.1 9.4l-2.7 5.6" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
      </Svg>
    ),
  },
  deepagents: {
    color: "#c084fc",
    glyph: <Bot className="w-3.5 h-3.5 text-purple-400 shrink-0" />,
  },
  pocketflow: {
    color: "#8b5cf6",
    glyph: <Workflow className="w-3.5 h-3.5 text-violet-500 shrink-0" />,
  },
  "gemini ai": {
    color: "#4f46e5",
    glyph: (
      <Svg>
        <path
          d="M12 2.5C12.7 7.6 16.4 11.3 21.5 12c-5.1.7-8.8 4.4-9.5 9.5-.7-5.1-4.4-8.8-9.5-9.5 5.1-.7 8.8-4.4 9.5-9.5z"
          fill="#6366f1"
        />
      </Svg>
    ),
  },
  "google gemini ai": {
    color: "#4f46e5",
    glyph: (
      <Svg>
        <path
          d="M12 2.5C12.7 7.6 16.4 11.3 21.5 12c-5.1.7-8.8 4.4-9.5 9.5-.7-5.1-4.4-8.8-9.5-9.5 5.1-.7 8.8-4.4 9.5-9.5z"
          fill="#6366f1"
        />
      </Svg>
    ),
  },
  openai: {
    color: "#10b981",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="9" stroke="#10b981" strokeWidth="2" />
        <circle cx="12" cy="12" r="3.4" stroke="#10b981" strokeWidth="1.8" />
        <path d="M12 3v5.5M19.8 7.5 15 10.2M19.8 16.5 15 13.8M12 21v-5.5M4.2 16.5 9 13.8M4.2 7.5 9 10.2" stroke="#10b981" strokeWidth="1.3" />
      </Svg>
    ),
  },
  "claude code": {
    color: "#d97757",
    glyph: (
      <Svg>
        <path
          d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M3 12h18"
          stroke="#d97757"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </Svg>
    ),
  },
  "github copilot": {
    color: "#38bdf8",
    glyph: (
      <Svg>
        <path d="M5 10c0-3.5 3-5.5 7-5.5s7 2 7 5.5v4c0 2.5-2.5 4.5-7 4.5S5 16.5 5 14v-4z" fill="#334155" stroke="#38bdf8" strokeWidth="1.3" />
        <rect x="7.5" y="10" width="9" height="4" rx="2" fill="#0f172a" />
        <circle cx="10.2" cy="12" r="1.1" fill="#38bdf8" />
        <circle cx="13.8" cy="12" r="1.1" fill="#38bdf8" />
      </Svg>
    ),
  },
  "google antigravity": {
    color: "#60a5fa",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="8.5" stroke="#3b82f6" strokeWidth="1.8" strokeDasharray="3 2" />
        <path d="M12 6.5 16 16l-4-2.2L8 16l4-9.5z" fill="#60a5fa" />
      </Svg>
    ),
  },
  llms: { color: "#a78bfa", glyph: <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" /> },
  "agent skills": { color: "#f472b6", glyph: <Sparkles className="w-3.5 h-3.5 text-pink-400 shrink-0" /> },
  vapi: { color: "#14b8a6", glyph: <Radio className="w-3.5 h-3.5 text-teal-400 shrink-0" /> },
  "eleven labs": {
    color: "#64748b",
    glyph: (
      <Svg>
        <rect x="7" y="4" width="3.2" height="16" rx="1" fill="currentColor" />
        <rect x="13.8" y="4" width="3.2" height="16" rx="1" fill="currentColor" />
      </Svg>
    ),
  },
  deepgram: { color: "#13ef93", glyph: <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> },
  azure: {
    color: "#0078d4",
    glyph: (
      <Svg>
        <path d="M13.2 3.5 5 18.5h4.3l4.6-8.4-2.1-3.8 1.4-2.8z" fill="#0078d4" />
        <path d="M14 8.2 10.6 15l5.1 3.5H20L14 8.2z" fill="#38bdf8" />
      </Svg>
    ),
  },

  // Databases & Vectors
  elasticsearch: {
    color: "#f59e0b",
    glyph: (
      <Svg>
        <rect x="3" y="4.5" width="14" height="3.8" rx="1.9" fill="#f59e0b" />
        <rect x="3" y="10.1" width="18" height="3.8" rx="1.9" fill="#0ea5e9" />
        <rect x="3" y="15.7" width="12" height="3.8" rx="1.9" fill="#10b981" />
      </Svg>
    ),
  },
  redis: {
    color: "#dc2626",
    glyph: (
      <Svg>
        <path d="M12 4 21 8l-9 4-9-4 9-4z" fill="#ef4444" />
        <path d="M3 12l9 4 9-4" stroke="#dc2626" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 16l9 4 9-4" stroke="#b91c1c" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
  sql: { color: "#0284c7", glyph: <Database className="w-3.5 h-3.5 text-sky-500 shrink-0" /> },
  postgresql: { color: "#336791", glyph: <Database className="w-3.5 h-3.5 text-[#336791] shrink-0" /> },
  mysql: { color: "#00758f", glyph: <Database className="w-3.5 h-3.5 text-[#00758f] shrink-0" /> },
  mlflow: { color: "#0194e2", glyph: <Workflow className="w-3.5 h-3.5 text-[#0194e2] shrink-0" /> },
  langfuse: { color: "#64748b", glyph: <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" /> },
  mongodb: {
    color: "#16a34a",
    glyph: (
      <Svg>
        <path d="M12 2.5C15.5 6.5 17 10 17 13.2a5 5 0 0 1-10 0C7 10 8.5 6.5 12 2.5z" fill="#22c55e" />
        <path d="M12 6v15.5" stroke="#14532d" strokeWidth="1.4" strokeLinecap="round" />
      </Svg>
    ),
  },
  "mongodb v8": {
    color: "#16a34a",
    glyph: (
      <Svg>
        <path d="M12 2.5C15.5 6.5 17 10 17 13.2a5 5 0 0 1-10 0C7 10 8.5 6.5 12 2.5z" fill="#22c55e" />
        <path d="M12 6v15.5" stroke="#14532d" strokeWidth="1.4" strokeLinecap="round" />
      </Svg>
    ),
  },
  qdrant: {
    color: "#dc244c",
    glyph: (
      <Svg>
        <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5z" fill="#dc244c" />
        <path d="M12 6.5 16.5 9v5.5L12 17l-4.5-2.5V9L12 6.5z" fill="#fff" />
        <path d="M14.5 15 19 18.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
  },
  pinecone: {
    color: "#000000",
    glyph: (
      <Svg>
        <path d="M12 3 18.5 11.5h-3.2L19 17h-4.5v3.5h-5V17H5l3.7-5.5H5.5L12 3z" fill="#0ea5e9" />
      </Svg>
    ),
  },

  // DevOps / Cloud
  git: {
    color: "#f05032",
    glyph: (
      <Svg>
        <rect x="4" y="4" width="16" height="16" rx="3" transform="rotate(45 12 12)" fill="#f05032" />
        <circle cx="10.5" cy="9.5" r="1.4" fill="#fff" />
        <circle cx="10.5" cy="14.5" r="1.4" fill="#fff" />
        <circle cx="14.5" cy="12" r="1.4" fill="#fff" />
        <path d="M10.5 9.5v5M10.5 10.2l4 1.8" stroke="#fff" strokeWidth="1.2" />
      </Svg>
    ),
  },
  nginx: {
    color: "#009639",
    glyph: (
      <Svg>
        <path d="M12 2.2 20.6 7v10L12 21.8 3.4 17V7L12 2.2z" fill="#009639" />
        <path d="M8.5 16V8l7 8V8" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
  docker: {
    color: "#2496ed",
    glyph: (
      <Svg>
        <rect x="4.5" y="10" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <rect x="8" y="10" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <rect x="11.5" y="10" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <rect x="8" y="6.8" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <rect x="11.5" y="6.8" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <path d="M2.5 13.5h15.5c1.5 0 2.5-.8 3.2-1.8-.4 4.2-3.4 7.5-9.5 7.5-5.6 0-9-2.8-9.2-5.7z" fill="#2496ed" />
      </Svg>
    ),
  },
  gcp: {
    color: "#4285f4",
    glyph: (
      <Svg>
        <path d="M6.5 16.5A4.5 4.5 0 0 1 7 7.6a5.5 5.5 0 0 1 10.6 1.6 3.7 3.7 0 0 1-.6 7.3H6.5z" fill="#4285f4" />
        <circle cx="12" cy="12.5" r="2.2" fill="#fff" />
      </Svg>
    ),
  },
  aws: {
    color: "#ff9900",
    glyph: (
      <Svg>
        <text x="12" y="13" textAnchor="middle" fill="currentColor" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
          aws
        </text>
        <path d="M5 16.2c4.2 3 9.8 3 14 0" stroke="#ff9900" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M17.2 15.2 19.6 16l-.9 2.2" stroke="#ff9900" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
  kubernetes: {
    color: "#326ce5",
    glyph: (
      <Svg>
        <path d="M12 2.5 19.5 6.1l1.9 8.1-5.2 6.5H7.8l-5.2-6.5 1.9-8.1L12 2.5z" fill="#326ce5" />
        <circle cx="12" cy="12" r="3.4" stroke="#fff" strokeWidth="1.5" />
        <path d="M12 5.5v3M12 15.5v3M5.8 9.2l2.8 1.5M15.4 13.3l2.8 1.5M18.2 9.2l-2.8 1.5M8.6 13.3l-2.8 1.5" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
      </Svg>
    ),
  },
  jenkins: {
    color: "#d33833",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="9.5" fill="#d33833" />
        <text x="12" y="15.5" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800" fontFamily="serif">
          J
        </text>
      </Svg>
    ),
  },
  "github actions": {
    color: "#2088ff",
    glyph: (
      <Svg>
        <circle cx="12" cy="12" r="9" fill="#2088ff" />
        <path d="M10 8.2 16 12l-6 3.8V8.2z" fill="#fff" />
      </Svg>
    ),
  },
  stripe: {
    color: "#635bff",
    glyph: (
      <Svg>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#635bff" />
        <text x="12" y="16.8" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="sans-serif">
          S
        </text>
      </Svg>
    ),
  },
  docusaurus: {
    color: "#3ecc5f",
    glyph: (
      <Svg>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#16a34a" />
        <path d="M12 6.5c3.5 1 5.2 4 4.2 8-2.2 1.8-6.2 1.8-8.4 0-1-4 .7-7 4.2-8z" fill="#fff" />
      </Svg>
    ),
  },

  // Messaging & Events
  "apache kafka": {
    color: "#f97316",
    glyph: (
      <Svg>
        <circle cx="8" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="16.5" cy="6" r="2" fill="#f97316" />
        <circle cx="17.5" cy="12" r="2" fill="#f97316" />
        <circle cx="16.5" cy="18" r="2" fill="#f97316" />
        <path d="M10.4 10.6l4.4-3.3M10.7 12h4.8M10.4 13.4l4.4 3.3" stroke="currentColor" strokeWidth="1.5" />
      </Svg>
    ),
  },
  bullmq: { color: "#f43f5e", glyph: <Zap className="w-3.5 h-3.5 text-rose-500 shrink-0" /> },
  rabbitmq: {
    color: "#ff6600",
    glyph: (
      <Svg>
        <rect x="3" y="9" width="18" height="11" rx="2" fill="#ff6600" />
        <rect x="5.5" y="4" width="3" height="6" rx="1" fill="#ff6600" />
        <rect x="10.5" y="4" width="3" height="6" rx="1" fill="#ff6600" />
        <rect x="14.5" y="13.2" width="3" height="3" rx="0.6" fill="#fff" />
      </Svg>
    ),
  },
  fcm: { color: "#f59e0b", glyph: <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" /> },
  websockets: { color: "#38bdf8", glyph: <Network className="w-3.5 h-3.5 text-sky-400 shrink-0" /> },

  // Web3
  "ethers.js": {
    color: "#6366f1",
    glyph: (
      <Svg>
        <path d="M12 2.5 5.8 12.4 12 16l6.2-3.6L12 2.5z" fill="#6366f1" />
        <path d="M12 21.5 5.8 13.8 12 17.4l6.2-3.6L12 21.5z" fill="#818cf8" />
      </Svg>
    ),
  },
  tronweb: {
    color: "#ef4444",
    glyph: (
      <Svg>
        <path d="M4 5l16 3-8.5 12L4 5z" stroke="#ef4444" strokeWidth="1.9" fill="#ef444422" strokeLinejoin="round" />
        <path d="M4 5l8.8 5.2L20 8M12.8 10.2 11.5 20" stroke="#ef4444" strokeWidth="1.3" />
      </Svg>
    ),
  },

  // AI Architectures & Concepts
  rag: { color: "#a78bfa", glyph: <Search className="w-3.5 h-3.5 text-violet-400 shrink-0" /> },
  "autonomous agents": { color: "#f472b6", glyph: <Bot className="w-3.5 h-3.5 text-pink-400 shrink-0" /> },
  "multi-node ai pipelines": { color: "#a78bfa", glyph: <Workflow className="w-3.5 h-3.5 text-violet-400 shrink-0" /> },
  "context engineering": { color: "#38bdf8", glyph: <BrainCircuit className="w-3.5 h-3.5 text-sky-400 shrink-0" /> },
  "semantic search": { color: "#34d399", glyph: <Search className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> },
  mcp: { color: "#f59e0b", glyph: <Plug className="w-3.5 h-3.5 text-amber-400 shrink-0" /> },
  "llm-grounded validation": { color: "#22c55e", glyph: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> },
  "memory management": { color: "#818cf8", glyph: <Cpu className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> },
  "human-in-the-loop": { color: "#fb923c", glyph: <UserCheck className="w-3.5 h-3.5 text-orange-400 shrink-0" /> },
  "ci/cd": { color: "#60a5fa", glyph: <GitBranch className="w-3.5 h-3.5 text-blue-400 shrink-0" /> },
  "event-driven systems": { color: "#fb923c", glyph: <Radio className="w-3.5 h-3.5 text-orange-400 shrink-0" /> },
  "smart contract integration": { color: "#2dd4bf", glyph: <Blocks className="w-3.5 h-3.5 text-teal-400 shrink-0" /> },
  "smart contracts": { color: "#2dd4bf", glyph: <Blocks className="w-3.5 h-3.5 text-teal-400 shrink-0" /> },
  "cms & e-commerce": { color: "#f472b6", glyph: <Layers className="w-3.5 h-3.5 text-pink-400 shrink-0" /> },
  cqrs: { color: "#10b981", glyph: <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> },
  "event-driven": { color: "#fb923c", glyph: <Radio className="w-3.5 h-3.5 text-orange-400 shrink-0" /> },
  "aws/gcp": { color: "#60a5fa", glyph: <Layers className="w-3.5 h-3.5 text-blue-400 shrink-0" /> },
  "sql / mongodb": { color: "#34d399", glyph: <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> },
};

export function SkillLogo({ name }: { name: string }) {
  const spec = LOGO_MAP[name.toLowerCase().trim()];
  if (spec) return spec.glyph;
  return <Cpu className="w-3.5 h-3.5 opacity-70 shrink-0" />;
}

export function SkillChip({
  name,
  accent,
  size = "sm",
}: {
  name: string;
  accent?: string;
  size?: "xs" | "sm" | "md";
}) {
  const spec = LOGO_MAP[name.toLowerCase().trim()];
  const borderColor = accent ? `${accent}55` : spec ? `${spec.color}45` : undefined;
  const padding =
    size === "xs"
      ? "px-2 py-0.5 text-[10px] gap-1"
      : size === "md"
      ? "px-3 py-1.5 text-xs gap-2"
      : "px-2.5 py-1 text-[11px] gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-md border font-mono-code bg-white/75 dark:bg-slate-900/80 border-stone-400/30 dark:border-slate-700 ${padding}`}
      style={borderColor ? { borderColor } : undefined}
    >
      <SkillLogo name={name} />
      <span>{name}</span>
    </span>
  );
}
