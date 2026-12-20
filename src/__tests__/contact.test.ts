import { describe, expect, it } from "vitest";
import { buildMailtoHref, validateContact } from "@/lib/contact";

describe("contact reasons", () => {
  const payload = { name: "Alex", email: "alex@example.com", topic: "Design workshop", message: "Let's discuss a workshop." };

  it("accepts a custom reason and includes it in the email subject", () => {
    expect(validateContact(payload)).toEqual({});
    expect(decodeURIComponent(buildMailtoHref("hello@example.com", payload))).toContain("[Design workshop]");
  });

  it("requires a reason and limits its length", () => {
    expect(validateContact({ ...payload, topic: "  " }).topic).toBeTruthy();
    expect(validateContact({ ...payload, topic: "x".repeat(121) }).topic).toBeTruthy();
  });
});
