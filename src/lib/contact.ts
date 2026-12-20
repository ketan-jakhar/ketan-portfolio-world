export interface ContactPayload {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactFieldErrors {
  name?: string;
  email?: string;
  topic?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(input: Partial<ContactPayload>): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = (input.name ?? "").trim();
  const email = (input.email ?? "").trim();
  const message = (input.message ?? "").trim();
  const topic = (input.topic ?? "General Inquiry").trim();

  if (!topic || topic.length > 120) {
    errors.topic = "Please enter a reason of up to 120 characters.";
  }

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }
  if (!EMAIL_RE.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (message.length < 10) {
    errors.message = "Please enter a brief message (at least 10 characters).";
  } else if (message.length > 4000) {
    errors.message = "Message is too long (max 4,000 characters).";
  }

  return errors;
}

export function buildMailtoHref(
  recipient: string,
  payload: ContactPayload
): string {
  const subject = encodeURIComponent(
    `[${payload.topic}] Portfolio Inquiry from ${payload.name.trim()}`
  );
  const body = encodeURIComponent(
    `Hi Ketan,\n\n${payload.message.trim()}\n\n— ${payload.name.trim()}\nReply to: ${payload.email.trim()}`
  );
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}
