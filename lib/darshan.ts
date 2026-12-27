/** Darshan hours, in minutes after midnight in India. Open every day. */
export const DARSHAN_SESSIONS = [
  { name: "Morning", opens: 6 * 60 + 30, closes: 12 * 60 + 30 },
  { name: "Evening", opens: 17 * 60 + 30, closes: 20 * 60 + 30 },
] as const;

export function clock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export interface DarshanStatus {
  open: boolean;
  /** "Open for darshan until 12:30 PM" / "Opens at 5:30 PM" */
  label: string;
}

/** Whether the temple is open at a moment, wherever the visitor's own clock is. */
export function darshanStatus(at: Date): DarshanStatus {
  // India keeps UTC+5:30 all year.
  const now = (at.getUTCHours() * 60 + at.getUTCMinutes() + 330) % 1440;
  const current = DARSHAN_SESSIONS.find((s) => now >= s.opens && now < s.closes);
  if (current) return { open: true, label: `Open for darshan until ${clock(current.closes)}` };
  const next = DARSHAN_SESSIONS.find((s) => now < s.opens);
  return next
    ? { open: false, label: `Closed now, opens at ${clock(next.opens)}` }
    : { open: false, label: `Closed now, opens tomorrow at ${clock(DARSHAN_SESSIONS[0].opens)}` };
}

/** Whole days between two YYYY-MM-DD dates. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}
