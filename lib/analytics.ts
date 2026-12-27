/**
 * Google Analytics 4 — switched on by NEXT_PUBLIC_GA_ID (the "G-…" measurement
 * ID from Analytics → Admin → Data streams). With it unset nothing loads and
 * every call here is a no-op, so local development sends no data.
 *
 * Only counts and amounts are sent: never a devotee's name, phone, email or
 * booking reference — Google's terms forbid personal data in Analytics.
 */
import { sendGAEvent } from "@next/third-parties/google";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";

/** Admin screens are the temple's own staff — keep them out of the numbers. */
export const isUntrackedPath = (path: string) => path.startsWith("/admin");

function track(event: string, params: Record<string, string | number>) {
  if (!GA_ID || typeof window === "undefined" || !window.dataLayer) return;
  sendGAEvent("event", event, params);
}

/** A seva booking whose payment Razorpay has confirmed. */
export function trackSevaBooked(amount: number, sevaCount: number) {
  track("seva_booked", { value: amount, currency: "INR", seva_count: sevaCount });
}

/** A donation whose payment Razorpay has confirmed. */
export function trackDonation(amount: number, purpose: string) {
  track("donation", { value: amount, currency: "INR", purpose });
}
