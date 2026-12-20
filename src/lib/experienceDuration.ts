const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthIndex(value: string | undefined): number | null {
  const match = value?.match(/^([A-Z][a-z]{2}) (\d{4})$/);
  if (!match || !MONTHS.includes(match[1])) return null;
  return Number(match[2]) * 12 + MONTHS.indexOf(match[1]);
}

function formatMonths(months: number): string {
  const years = Math.floor(months / 12);
  const remainder = months % 12;
  return [years ? `${years} yr${years === 1 ? "" : "s"}` : "", remainder ? `${remainder} mo${remainder === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ");
}

/** Count the calendar months covered by a month-level employment period. */
export function experienceDuration(period: string, now = new Date()): string | null {
  const [start, end] = period.split(" – ");
  const first = monthIndex(start);
  const last = end === "Present" ? now.getFullYear() * 12 + now.getMonth() : monthIndex(end);
  if (first === null || last === null || last < first) return null;
  return formatMonths(last - first + 1);
}

/** Count distinct employed calendar months, merging overlapping roles. */
export function totalExperienceDuration(periods: string[], now = new Date()): string | null {
  const months = new Set<number>();
  for (const period of periods) {
    const [start, end] = period.split(" – ");
    const first = monthIndex(start);
    const last = end === "Present" ? now.getFullYear() * 12 + now.getMonth() : monthIndex(end);
    if (first === null || last === null || last < first) continue;
    for (let month = first; month <= last; month++) months.add(month);
  }
  return months.size ? formatMonths(months.size) : null;
}
