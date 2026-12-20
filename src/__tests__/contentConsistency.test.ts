import { describe, expect, it } from "vitest";
import { EXPERIENCE, FEATURED_SKILLS, PROFILE, SKILL_CATEGORIES } from "@/data/portfolio";
import { RESUME } from "@/data/resume";
import { INTERIORS } from "@/data/interiors";

describe("shared portfolio content", () => {
  it("uses the same profile, education and skills in the résumé", () => {
    expect(RESUME.name).toBe(PROFILE.name);
    expect(RESUME.location).toBe(PROFILE.hometown);
    expect(RESUME.education.institution).toBe(PROFILE.educationHistory[0].institution);
    expect(PROFILE.educationHistory).toHaveLength(3);
    expect(RESUME.education.institution).toBe(PROFILE.education.institution);
    expect(RESUME.skills).toEqual(SKILL_CATEGORIES.map(({ label, items }) => ({
      label,
      text: items.join(", "),
    })));
  });

  it("keeps featured skills and the Skills page aligned", () => {
    const skills = SKILL_CATEGORIES.flatMap((category) => category.items);
    for (const skill of FEATURED_SKILLS) expect(skills).toContain(skill);
    for (const skill of ["PostgreSQL", "MySQL", "MLflow", "Langfuse"]) expect(skills).toContain(skill);
    for (const skill of ["Semantic Search", "Human-in-the-loop"]) expect(skills).not.toContain(skill);
  });

  it("uses the same employment periods in the CV and world", () => {
    for (const [index, [key, experience]] of Object.entries(EXPERIENCE).entries()) {
      expect(RESUME.experience[index].period).toBe(experience.period);
      const station = INTERIORS.work.stations.find((item) =>
        item.action.kind === "experience" && item.action.key === key
      );
      expect(station?.dateLabel).toBe(experience.period);
    }
  });
});
