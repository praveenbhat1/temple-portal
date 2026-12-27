"use client";
import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const id = window.setInterval(tick, 15_000);
  return () => window.clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000);

/**
 * The current time to the minute, or null while server-rendering. The home
 * page is prerendered at build time, so anything date-dependent has to wait
 * for the browser or it would show the day of the last deploy.
 */
export function useNow(): Date | null {
  const m = useSyncExternalStore(subscribe, minute, () => 0);
  return m ? new Date(m * 60_000) : null;
}
