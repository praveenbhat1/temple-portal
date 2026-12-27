"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { subscribeAnnouncements, type Announcement } from "@/lib/firestore";

/** The latest temple announcement. Nothing at all when there isn't one. */
export default function HomeNotice() {
  const [latest, setLatest] = useState<Announcement | null>(null);
  useEffect(() => subscribeAnnouncements((all) => setLatest(all[0] ?? null)), []);
  if (!latest) return null;

  return (
    <section className="bg-saffron-50 border-y border-saffron-100">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-10 md:py-14 grid md:grid-cols-[1fr_auto] gap-6 md:gap-16 md:items-center">
        <div className="max-w-[44rem]">
          <h2 className="font-serif text-2xl md:text-4xl text-foreground leading-tight">{latest.title}</h2>
          <p className="mt-3 text-gray-600 md:text-lg leading-relaxed line-clamp-3">{latest.description}</p>
        </div>
        <Link href="/announcements" className="inline-flex items-center gap-2 py-1 font-semibold text-saffron-700 hover:text-saffron-900 transition-colors">
          All temple news <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
