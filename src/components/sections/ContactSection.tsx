"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import {
  buildMailtoHref,
  validateContact,
  type ContactFieldErrors,
  type ContactPayload,
} from "@/lib/contact";

const TOPICS = [
  "AI Consulting",
  "Freelance Build",
  "System Architecture",
  "Just Saying Hi",
  "Other",
] as const;

const MESSAGE_PLACEHOLDERS: Record<(typeof TOPICS)[number], string> = {
  "AI Consulting": "Tell me about your AI goals or challenges...",
  "Freelance Build": "Describe what you want to build and your timeline...",
  "System Architecture": "Share your architecture questions or system requirements...",
  "Just Saying Hi": "Say hello or tell me what brought you here...",
  Other: "Tell me a little more about your reason for reaching out...",
};

export default function ContactSection({ onOpenCv }: { onOpenCv?: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("AI Consulting");
  const [customTopic, setCustomTopic] = useState("");
  const [message, setMessage] = useState("");
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback" | "error">("idle");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [lastPayload, setLastPayload] = useState<ContactPayload | null>(null);

  const copyText = async (value: string, field: "email" | "phone") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // clipboard fallback silently ignored
    }
  };

  const clearFieldError = (field: keyof ContactFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const payload: ContactPayload = {
      name: name.trim(),
      email: email.trim(),
      topic: topic === "Other" ? customTopic.trim() : topic,
      message: message.trim(),
    };

    const errors = validateContact(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("idle");
      return;
    }

    setLastPayload(payload);
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: "delivered" | "fallback";
        error?: string;
        fieldErrors?: ContactFieldErrors;
      };

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setStatus("error");
        setErrorMsg(
          data.error || "Could not send your message. Please retry or open an email draft below."
        );
        return;
      }

      if (data.mode === "fallback") {
        setStatus("fallback");
        return;
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
      setCustomTopic("");
      setTopic("AI Consulting");
      setFieldErrors({});
    } catch {
      setStatus("error");
      setErrorMsg("Network error while sending. Please retry or use the email draft button below.");
    }
  };

  const mailtoFallbackHref = buildMailtoHref(
    PROFILE.email,
    lastPayload ?? { name: name.trim() || "Visitor", email: email.trim(), topic: topic === "Other" ? customTopic.trim() : topic, message: message.trim() }
  );

  return (
    <div className="space-y-5">
      {/* Header + Availability */}
      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-base sm:text-lg gta-title">
            LET&apos;S CONNECT &amp; BUILD
          </h2>
          <p className="text-xs opacity-85 mt-0.5">{PROFILE.availabilityDetail}</p>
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
        noValidate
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
              <span key={t} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <button
                type="button"
                aria-pressed={topic === t}
                onClick={() => { setTopic(t); clearFieldError("topic"); }}
                className={`px-2.5 py-1 rounded-full text-[11px] border transition cursor-pointer ${
                  topic === t
                    ? "bg-amber-500 text-stone-950 border-amber-600 font-semibold"
                    : "border-stone-400/35 dark:border-slate-700 hover:border-amber-500/70"
                }`}
              >
                {t}
              </button>
              {t === "Other" && topic === "Other" && (
                <input
                  id="contact-topic"
                  value={customTopic}
                  maxLength={120}
                  onChange={(e) => { setCustomTopic(e.target.value); clearFieldError("topic"); }}
                  placeholder="Your reason"
                  aria-label="Your reason"
                  aria-invalid={Boolean(fieldErrors.topic)}
                  aria-describedby={fieldErrors.topic ? "contact-topic-error" : undefined}
                  style={{ width: "8rem", minWidth: "8rem", flex: "0 0 8rem" }}
                  className="rounded-full border border-stone-400/40 dark:border-slate-700 bg-white/85 dark:bg-slate-950/90 px-2.5 py-1 text-[11px] focus:border-amber-500"
                />
              )}
              </span>
            ))}
          </div>
          {topic === "Other" && fieldErrors.topic && <p id="contact-topic-error" className="text-[11px] text-rose-600">{fieldErrors.topic}</p>}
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
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError("name");
              }}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
              placeholder="e.g. Alex Rivera"
              className={`w-full rounded-lg border bg-white/85 dark:bg-slate-950/90 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-400 px-3 py-2 text-xs outline-none focus:border-amber-500 ${
                fieldErrors.name
                  ? "border-rose-500"
                  : "border-stone-400/40 dark:border-slate-700"
              }`}
            />
            {fieldErrors.name && (
              <p id="contact-name-error" className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                {fieldErrors.name}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="contact-email" className="text-[11px] font-medium opacity-80 block mb-1">
              Your Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
              placeholder="you@company.com"
              className={`w-full rounded-lg border bg-white/85 dark:bg-slate-950/90 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-400 px-3 py-2 text-xs outline-none focus:border-amber-500 ${
                fieldErrors.email
                  ? "border-rose-500"
                  : "border-stone-400/40 dark:border-slate-700"
              }`}
            />
            {fieldErrors.email && (
              <p id="contact-email-error" className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="contact-msg" className="text-[11px] font-medium opacity-80">
              Message
            </label>
            <span className="text-[10px] font-mono-code opacity-55">
              {message.length}/4000
            </span>
          </div>
          <textarea
            id="contact-msg"
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              clearFieldError("message");
            }}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "contact-msg-error" : undefined}
            placeholder={MESSAGE_PLACEHOLDERS[topic]}
            className={`w-full rounded-lg border bg-white/85 dark:bg-slate-950/90 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-400 px-3 py-2 text-xs outline-none focus:border-amber-500 resize-y ${
              fieldErrors.message
                ? "border-rose-500"
                : "border-stone-400/40 dark:border-slate-700"
            }`}
          />
          {fieldErrors.message && (
            <p id="contact-msg-error" className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
              {fieldErrors.message}
            </p>
          )}
        </div>

        {status === "error" && (
          <div
            role="alert"
            className="rounded-lg bg-rose-500/15 border border-rose-500/40 p-3 text-xs text-rose-700 dark:text-rose-300 space-y-2"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
            <a
              href={mailtoFallbackHref}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Email Draft
            </a>
          </div>
        )}

        {status === "fallback" && (
          <div
            role="status"
            className="rounded-lg bg-amber-500/15 border border-amber-500/40 p-3 text-xs text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2"
          >
            <span>Form service not configured — send directly via your email app:</span>
            <a
              href={mailtoFallbackHref}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-stone-950 text-[11px] font-semibold transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Email Draft
            </a>
          </div>
        )}

        {status === "sent" && (
          <div
            role="status"
            className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 p-3 text-xs text-emerald-800 dark:text-emerald-300 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>
                Message sent! Ketan will reply to{" "}
                <strong className="font-mono-code">{lastPayload?.email}</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="text-[11px] font-semibold underline cursor-pointer"
            >
              Send another
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-stone-950 font-pixel text-[10px] transition cursor-pointer"
        >
          {status === "sending" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          {status === "sending" ? "SENDING..." : "SEND MESSAGE"}
        </button>
      </form>
    </div>
  );
}
