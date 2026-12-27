"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { daysBetween } from "@/lib/darshan";
import { todayInIndia, upcomingEvents } from "@/lib/templeCalendar";
import { useNow } from "@/lib/useNow";

export function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** The next Chaturthi or festival, and how far off it is. */
export default function NextSacredDay() {
  const now = useNow();
  const today = now && todayInIndia(now);
  const next = today ? upcomingEvents(today)[0] : undefined;

  if (!today || !next) {
    return (
      <>
        <p className="font-serif text-2xl md:text-3xl leading-tight">Chaturthi and festival days</p>
        <Link href="/calendar" className="inline-flex items-center gap-2 mt-4 py-1 text-gold-400 font-semibold hover:text-gold-200 transition-colors">
          See the calendar <ArrowRight size={17} />
        </Link>
      </>
    );
  }

  const days = daysBetween(today, next.date);
  const away = days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
  return (
    <>
      <p className="font-serif text-2xl md:text-3xl leading-tight">{next.title}</p>
      <p className="text-ivory/75 mt-2">
        {away}, {longDate(next.date)}
      </p>
      <Link href={`/sevas?date=${next.date}`} className="inline-flex items-center gap-2 mt-4 py-1 text-gold-400 font-semibold hover:text-gold-200 transition-colors">
        Book a seva for this day <ArrowRight size={17} />
      </Link>
    </>
  );
}
