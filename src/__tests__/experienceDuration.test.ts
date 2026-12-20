import { describe, expect, it } from "vitest";
import { experienceDuration, totalExperienceDuration } from "@/lib/experienceDuration";

describe("experienceDuration", () => {
  it("counts the months covered by a completed role", () => {
    expect(experienceDuration("Jan 2025 – Oct 2025")).toBe("10 mos");
    expect(experienceDuration("Dec 2022 – Feb 2024")).toBe("1 yr 3 mos");
  });

  it("uses the current month for an ongoing role", () => {
    expect(experienceDuration("Nov 2025 – Present", new Date(2026, 11, 20))).toBe("1 yr 2 mos");
  });

  it("rejects invalid periods", () => {
    expect(experienceDuration("Jan 2025 – Dec 2024")).toBeNull();
    expect(experienceDuration("Invalid")).toBeNull();
  });
});

describe("totalExperienceDuration", () => {
  it("counts overlapping months once and excludes gaps", () => {
    expect(totalExperienceDuration(["Jan 2025 – Mar 2025", "Mar 2025 – May 2025", "Jul 2025 – Jul 2025"])).toBe("6 mos");
  });

  it("updates as ongoing employment crosses a month boundary", () => {
    const periods = ["Jan 2025 – Dec 2025", "Jan 2026 – Present"];
    expect(totalExperienceDuration(periods, new Date(2026, 0, 31))).toBe("1 yr 1 mo");
    expect(totalExperienceDuration(periods, new Date(2026, 1, 1))).toBe("1 yr 2 mos");
  });
});
