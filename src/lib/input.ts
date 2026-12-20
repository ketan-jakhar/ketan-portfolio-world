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

/** Whether keyboard input belongs to an editable control. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return !!target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]');
}

/** Keep game-level window listeners from capturing keys typed into form controls. */
export function protectEditableKeyboard(onFocus: () => void): () => void {
  const onKey = (event: KeyboardEvent) => {
    if (isEditableTarget(event.target)) event.stopPropagation();
  };
  const onFocusIn = (event: FocusEvent) => {
    if (isEditableTarget(event.target)) onFocus();
  };
  document.addEventListener("keydown", onKey);
  document.addEventListener("keyup", onKey);
  document.addEventListener("focusin", onFocusIn);
  return () => {
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("keyup", onKey);
    document.removeEventListener("focusin", onFocusIn);
  };
}
