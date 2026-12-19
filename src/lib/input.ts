/**
 * Shared desktop vs. touch/mobile prompt helpers.
 * Uses coarse-pointer detection or narrow mobile viewport so touch users
 * never see desktop-only keyboard prompts like "Press E" or "(BACKSPACE)".
 */
export function isCompactOrTouch(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(pointer: coarse)").matches === true ||
    window.innerWidth < 768
  );
}

/** Rewrite desktop keyboard prompt copy into clean touch copy on mobile. */
export function formatActionPrompt(prompt: string, touch: boolean): string {
  if (!touch) return prompt;
  return prompt
    .replace(/\bPress E to enter\b/gi, "Tap to enter")
    .replace(/\bPress E to Enter\b/g, "Tap to Enter")
    .replace(/\bPress E\s*·\s*/gi, "Tap · ")
    .replace(/\bPress E\b/gi, "Tap")
    .replace(/\s*\(BACKSPACE\)/gi, "");
}
