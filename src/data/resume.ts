import { EXPERIENCE, PROFILE, SKILL_CATEGORIES } from "@/data/portfolio";

export interface ResumeHighlight {
  label?: string;
  text: string;
}

export interface ResumeExperienceEntry {
  key: keyof typeof EXPERIENCE;
  role: string;
  company: string;
  tagline?: string;
  location: string;
  period: string;
  highlights: ResumeHighlight[];
}

export const RESUME = {
  name: PROFILE.name,
  title: PROFILE.title,
  location: PROFILE.hometown,
  phone: PROFILE.phone,
  email: PROFILE.email,
  github: PROFILE.github,
  linkedin: PROFILE.linkedin,
  website: "https://www.ketanjakhar.com",
  summary:
    "Fullstack AI Engineer with 5+ years of experience building distributed backend systems, internal automation agents, and production web products. Focused on fast APIs, clean architecture, and reliable shipping across e-commerce, SaaS, and fintech.",
  education: PROFILE.education,
  educationHistory: PROFILE.educationHistory,
  skills: SKILL_CATEGORIES.map((category) => ({
    label: category.label,
    text: category.items.join(", "),
  })),
  experience: [
    {
      key: "sephora",
      role: `${EXPERIENCE.sephora.role} (Consultant)`,
      company: EXPERIENCE.sephora.company,
      tagline: "Global beauty retail",
      location: EXPERIENCE.sephora.location,
      period: EXPERIENCE.sephora.period,
      highlights: [
        {
          text: "Building AI-assisted discovery and CMS workflows across e-commerce product catalogs.",
        },
        {
          text: "Automating recurring internal operations with focused agents designed for maintainability.",
        },
        {
          text: "Developed a TypeScript and Node.js Jira bug triage agent that analyzes incoming issues and routes root causes, cutting manual QA overhead.",
        },
      ],
    },
    {
      key: "dashclicks",
      role: EXPERIENCE.dashclicks.role,
      company: EXPERIENCE.dashclicks.company,
      tagline: "White-label SaaS for marketing agencies",
      location: EXPERIENCE.dashclicks.location,
      period: EXPERIENCE.dashclicks.period,
      highlights: [
        {
          text: "Built a RAG documentation platform using Google Gemini, Docusaurus, and TypeScript covering 15+ Node.js microservices (100,000+ lines generated, 95% semantic search accuracy).",
        },
        {
          text: "Set up GitHub Actions with grounded LLM checks to sync code changes with markdown docs, reducing documentation drift by 95%.",
        },
        {
          text: "Implemented a multi-node intent classification, vector search, and response pipeline for internal engineering search.",
        },
        {
          text: "Integrated Stripe payments (Apple Pay and Google Pay) and migrated legacy database queries to MongoDB v8.",
        },
      ],
    },
    {
      key: "resourceplan",
      role: EXPERIENCE.resourceplan.role,
      company: EXPERIENCE.resourceplan.company,
      tagline: "AI products for content & fundraising",
      location: EXPERIENCE.resourceplan.location,
      period: EXPERIENCE.resourceplan.period,
      highlights: [
        {
          text: "Owned backend and DevOps for two live AI platforms in content marketing and fundraising, maintaining high availability.",
        },
        {
          text: "Built EngagexAI multimedia automation pipelines, improving processing efficiency by ~80%.",
        },
        {
          text: "Integrated Vapi voice agents with OpenAI, Azure, ElevenLabs, and Deepgram for low-latency phone workflows.",
        },
        {
          text: "Rebuilt backend systems for CapitalxAI handling 65,000+ contacts and reducing cloud costs by ~$1,000/month.",
        },
      ],
    },
    {
      key: "zeltalabs",
      role: EXPERIENCE.zeltalabs.role,
      company: EXPERIENCE.zeltalabs.company,
      tagline: "UnTrade crypto automation",
      location: EXPERIENCE.zeltalabs.location,
      period: EXPERIENCE.zeltalabs.period,
      highlights: [
        {
          text: "Led backend engineering for UnTrade, supporting 28,000+ users and $4M+ in managed assets.",
        },
        {
          text: "Built Kafka event-driven pipelines that increased throughput by 600×.",
        },
        {
          text: "Implemented a CQRS read layer with Elasticsearch, cutting query latency from 5s to 200ms.",
        },
      ],
    },
    {
      key: "demons",
      role: EXPERIENCE.demons.role,
      company: EXPERIENCE.demons.company,
      tagline: "Decentralised Monsters",
      location: EXPERIENCE.demons.location,
      period: EXPERIENCE.demons.period,
      highlights: [
        {
          text: "Developed REST APIs for user profiles, transactions, and internal admin tooling.",
        },
        {
          text: "Built backend infrastructure supporting high-volume NFT launch transactions.",
        },
      ],
    },
  ] as ResumeExperienceEntry[],
};
