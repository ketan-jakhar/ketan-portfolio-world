import { EXPERIENCE, PROFILE, SKILL_CATEGORIES } from "@/data/portfolio";

// Detailed highlights transcribed from the supplied CV.
// Shared profile, dates, education and skills come from the portfolio data.
export const RESUME = {
  name: PROFILE.name,
  title: PROFILE.title,
  location: PROFILE.hometown,
  phone: PROFILE.phone,
  email: PROFILE.email,
  github: PROFILE.github,
  linkedin: PROFILE.linkedin,
  summary: PROFILE.summary,
  education: PROFILE.education,
  skills: SKILL_CATEGORIES.map((category) => ({
    label: category.label,
    text: category.items.join(", "),
  })),
  experience: [
    {
      role: `${EXPERIENCE.sephora.role} (Consultant)`,
      company: EXPERIENCE.sephora.company,
      location: EXPERIENCE.sephora.location,
      period: EXPERIENCE.sephora.period,
      highlights: [
        { text: "Architecting AI-driven experiences across CMS and e-commerce product catalogs to enhance user discovery and personalization." },
        { text: "Designing and implementing internal workflow automations via autonomous AI agents to streamline large-scale operations." },
        { text: "Developing an automated bug triage and resolution AI agent using TypeScript and Node.js for Jira bugs, significantly reducing manual QA overhead and accelerating deployment cycles." },
      ],
    },
    {
      role: EXPERIENCE.dashclicks.role,
      company: `${EXPERIENCE.dashclicks.company} – White-label SaaS for Marketing Agencies`,
      location: EXPERIENCE.dashclicks.location,
      period: EXPERIENCE.dashclicks.period,
      highlights: [
        { label: "Intelligent Documentation System", text: "Architected a RAG-powered documentation platform using Google Gemini AI, Docusaurus, and TypeScript, generating 100,000+ lines of documentation for 15+ Node.js microservices with 95% semantic search accuracy." },
        { label: "Advanced AI Pipelines", text: "Implemented a PocketFlow-based multi-node pipeline for query intent classification, vector search, and context-aware response generation." },
        { label: "Automated Maintenance", text: "Designed a GitHub Actions workflow with LLM-grounded validation to auto-sync code changes with markdown documentation, reducing drift by 95%." },
        { label: "Fullstack Integration", text: "Integrated Stripe payment infrastructure (Apple Pay & Google Pay) and migrated legacy DB code to MongoDB v8 for performance gains." },
      ],
    },
    {
      role: EXPERIENCE.resourceplan.role,
      company: EXPERIENCE.resourceplan.company,
      location: EXPERIENCE.resourceplan.location,
      period: EXPERIENCE.resourceplan.period,
      highlights: [
        { text: "Owned end-to-end backend and DevOps for AI platforms in content marketing and fundraising, maintaining high availability." },
        { text: "Architected EngagexAI, automating multimedia workflows and achieving an estimated 80% improvement in processing efficiency." },
        { text: "Integrated AI voice agents (Vapi) with Azure, OpenAI, Eleven Labs, and Deepgram." },
        { text: "Engineered backend systems for CapitalxAI handling 65,000+ contacts and saving ~$1,000/month." },
      ],
    },
    {
      role: EXPERIENCE.zeltalabs.role,
      company: EXPERIENCE.zeltalabs.company,
      location: EXPERIENCE.zeltalabs.location,
      period: EXPERIENCE.zeltalabs.period,
      highlights: [
        { text: "Led backend engineering for UnTrade, handling over $4M in assets with 28,000+ users." },
        { text: "Engineered Kafka-based event-driven pipelines, boosting throughput by 600x." },
        { text: "Built a CQRS-style system with Elasticsearch, reducing latency from 5s to 200ms." },
      ],
    },
    {
      role: EXPERIENCE.demons.role,
      company: `${EXPERIENCE.demons.company} (Decentralised Monsters)`,
      location: EXPERIENCE.demons.location,
      period: EXPERIENCE.demons.period,
      highlights: [
        { text: "Implemented scalable APIs for user profiles, transactions, and admin tooling." },
        { text: "Built infrastructure supporting high-volume NFT transactions and reliable revenue generation at launch." },
      ],
    },
  ] as { role: string; company: string; location: string; period: string; highlights: { label?: string; text: string }[] }[],
};
