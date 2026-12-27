"use client";
import { darshanStatus } from "@/lib/darshan";
import { useNow } from "@/lib/useNow";

/** Open or closed right now, in India time. Falls back to the hours until hydrated. */
export default function DarshanStatus({ className = "" }: { className?: string }) {
  const now = useNow();
  const status = now && darshanStatus(now);
  return (
    <p className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className={`w-2.5 h-2.5 rounded-full shrink-0 ${status?.open ? "bg-green-600" : "bg-gold-600"}`}
      />
      {status ? status.label : "Open every morning and evening"}
    </p>
  );
}
