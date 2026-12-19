import { NextResponse } from "next/server";
import { validateContact, type ContactPayload } from "@/lib/contact";

export async function POST(req: Request) {
  let body: Partial<ContactPayload>;
  try {
    body = (await req.json()) as Partial<ContactPayload>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const errors = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, error: "Please fix the highlighted fields.", fieldErrors: errors },
      { status: 400 }
    );
  }

  const payload: ContactPayload = {
    name: (body.name ?? "").trim(),
    email: (body.email ?? "").trim(),
    topic: (body.topic ?? "General Inquiry").trim(),
    message: (body.message ?? "").trim(),
  };

  const endpoint =
    process.env.FORMSPREE_URL || process.env.NEXT_PUBLIC_FORMSPREE_URL || "";

  if (!endpoint) {
    return NextResponse.json({
      ok: true,
      mode: "fallback",
      message: "Email service is not configured — use the direct email option below.",
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        _replyto: payload.email,
        _subject: `[${payload.topic}] Message from ${payload.name}`,
        topic: payload.topic,
        message: payload.message,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail = "Message service returned an error. Please try again or email directly.";
      try {
        const errJson = (await res.json()) as {
          error?: string;
          errors?: { message?: string }[];
        };
        if (errJson?.errors?.[0]?.message) {
          detail = errJson.errors[0].message;
        } else if (errJson?.error) {
          detail = errJson.error;
        }
      } catch {
        // ignore JSON parse errors from upstream
      }
      return NextResponse.json({ ok: false, error: detail }, { status: 502 });
    }

    return NextResponse.json({ ok: true, mode: "delivered" });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        ok: false,
        error: isTimeout
          ? "Request timed out. Please retry or open an email draft below."
          : "Network error reaching the form service. Please retry or email directly.",
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
