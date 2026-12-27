/**
 * Honeypot spam trap for the public booking and donation forms.
 *
 * Each form carries one extra text input that is moved off-screen and hidden
 * from screen readers, so a devotee never sees or fills it. Form-filling bots
 * fill every input they find, so a non-empty value marks the submission as
 * automated and the API route turns it away before anything is written.
 *
 * The name is deliberately not one browsers autofill ("website", "url",
 * "company" all get filled by Chrome and password managers), which would
 * otherwise reject a real devotee's booking.
 */
export const HONEYPOT_FIELD = "leaveBlank";

/** True when the request body looks like it came from a bot. */
export function isBot(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const value = (body as Record<string, unknown>)[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim() !== "";
}
