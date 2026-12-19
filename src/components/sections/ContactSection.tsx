"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";

const TOPICS = [
  "AI Consulting",
  "Freelance Build",
  "System Architecture",
  "Just Saying Hi",
] as const;

export default function ContactSection({ onOpenCv }: { onOpenCv?: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("AI Consulting");
  const [message, setMessage] = useState("");
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const copyText = async (value: string, field: "email" | "phone") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // clipboard fallback silently ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg("Please fill in your name, email, and message.");
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_URL;
    if (endpoint) {
      setStatus("sending");
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email, topic, message }),
        });
        if (!res.ok) throw new Error("Failed");
        setStatus("sent");
        return;
      } catch {
        setStatus("error");
        setErrorMsg("Could not send via form service — opening email draft instead!");
      }
    }

    // Reliable zero-backend mailto handoff
    const subject = encodeURIComponent(`[${topic}] Portfolio Inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Hi Ketan,\n\n${message.trim()}\n\n— ${name.trim()}\nReply to: ${email.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setStatus("sent");
  };

  return (
    <div className="space-y-5">
      {/* Header + Availability */}
      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-base sm:text-lg gta-title">
            LET&apos;S CONNECT &amp; BUILD
          </h2>
          <p className="text-xs opacity-85 mt-0.5">
            {PROFILE.availabilityDetail}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600 text-white font-pixel text-[8.5px]">
          <span className="w-2 h-2 rounded-full bg-lime-300 animate-pulse" />
          {PROFILE.availability}
        </span>
      </div>

      {/* Quick Action Grid */}
      <div className="grid sm:grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-stone-400/35 dark:border-slate-700 bg-white/60 dark:bg-slate-900/65 p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-pixel opacity-70">EMAIL</div>
              <a
                href={`mailto:${PROFILE.email}`}
                className="text-xs font-mono-code hover:underline truncate block"
              >
                {PROFILE.email}
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() => copyText(PROFILE.email, "email")}
            className="p-1.5 rounded border border-stone-400/30 dark:border-slate-700 hover:bg-amber-500/15 cursor-pointer shrink-0"
            aria-label="Copy email address"
          >
            {copiedField === "email" ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        <div className="rounded-lg border border-stone-400/35 dark:border-slate-700 bg-white/60 dark:bg-slate-900/65 p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-pixel opacity-70">PHONE</div>
              <a
                href={PROFILE.phoneHref}
                className="text-xs font-mono-code hover:underline truncate block"
              >
                {PROFILE.phone}
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() => copyText(PROFILE.phone, "phone")}
            className="p-1.5 rounded border border-stone-400/30 dark:border-slate-700 hover:bg-emerald-500/15 cursor-pointer shrink-0"
            aria-label="Copy phone number"
          >
            {copiedField === "phone" ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Direct Channels */}
      <div className="flex flex-wrap gap-2">
        <a
          href={PROFILE.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp
        </a>
        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition"
        >
          <Linkedin className="w-4 h-4" />
          LinkedIn
        </a>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-900 dark:bg-slate-800 hover:bg-stone-700 dark:hover:bg-slate-700 text-white text-xs font-semibold transition"
        >
          <Github className="w-4 h-4" />
          GitHub
        </a>
        {onOpenCv && (
          <button
            type="button"
            onClick={onOpenCv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-500/60 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-semibold cursor-pointer transition"
          >
            <FileText className="w-4 h-4" />
            View Full CV
          </button>
        )}
      </div>

      {/* Interactive Message Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-stone-400/35 dark:border-slate-700 bg-white/60 dark:bg-slate-900/65 p-4 space-y-3.5"
      >
        <div className="flex items-center gap-2 font-pixel text-[10px] gta-title">
          <Sparkles className="w-4 h-4 text-amber-500" />
          SEND A MESSAGE
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium opacity-80 block">What is this about?</label>
          <div className="flex flex-wrap gap-1.5">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`px-2.5 py-1 rounded-full text-[11px] border transition cursor-pointer ${
                  topic === t
                    ? "bg-amber-500 text-stone-950 border-amber-600 font-semibold"
                    : "border-stone-400/35 dark:border-slate-700 hover:border-amber-500/70"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="contact-name" className="text-[11px] font-medium opacity-80 block mb-1">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Rivera"
              className="w-full rounded-lg border border-stone-400/40 dark:border-slate-700 bg-white/85 dark:bg-slate-950/90 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-400 px-3 py-2 text-xs outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="text-[11px] font-medium opacity-80 block mb-1">
              Your Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg border border-stone-400/40 dark:border-slate-700 bg-white/85 dark:bg-slate-950/90 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-400 px-3 py-2 text-xs outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-msg" className="text-[11px] font-medium opacity-80 block mb-1">
            Message
          </label>
          <textarea
            id="contact-msg"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about the role, project, or idea..."
            className="w-full rounded-lg border border-stone-400/40 dark:border-slate-700 bg-white/85 dark:bg-slate-950/90 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-400 px-3 py-2 text-xs outline-none focus:border-amber-500 resize-y"
          />
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{errorMsg}</p>
        )}

        {status === "sent" && (
          <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 p-2.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>
              Draft ready → <strong className="font-mono-code">{PROFILE.email}</strong>
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-stone-950 font-pixel text-[10px] transition cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          {status === "sending" ? "SENDING..." : "SEND MESSAGE"}
        </button>
      </form>
    </div>
  );
}
