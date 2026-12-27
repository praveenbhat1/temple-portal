"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSevaAvailability, subscribeSevas, type Seva } from "@/lib/firestore";
import { ALL_SEVAS } from "@/lib/sevaData";
import { SEVAS_FOR_KIND, todayInIndia, upcomingEvents } from "@/lib/templeCalendar";
import { useNow } from "@/lib/useNow";
import { longDate } from "./NextSacredDay";

/** Sevas that are not tied to a particular day. */
const ANY_DAY = ["reg-8", "reg-6", "life-3", "vis-9"];

interface Row {
  id: string;
  name: string;
  nameKn: string;
  price: number;
}

/**
 * Same precedence as SevaBoard and the booking API: the printed board is the
 * starting point, and whatever the temple has edited in /admin wins.
 */
function rowsFor(ids: string[], live: Map<string, Seva>): Row[] {
  return ids.flatMap((id) => {
    const base = ALL_SEVAS.find((s) => s.id === id);
    if (!base) return [];
    const edited = live.get(id);
    if (edited && !["open", "basic"].includes(getSevaAvailability(edited))) return [];
    return [{
      id,
      name: edited?.name?.trim() || base.nameEn,
      nameKn: base.nameKn,
      price: edited && Number.isFinite(edited.price) ? edited.price : base.price,
    }];
  });
}

function SevaRows({ rows, date }: { rows: Row[]; date?: string }) {
  return (
    <ul className="border-t border-gray-300">
      {rows.map((s) => (
        <li key={s.id} className="border-b border-gray-300">
          <Link
            href={`/sevas?${date ? `date=${date}&` : ""}book=${s.id}`}
            className="group grid grid-cols-[1fr_auto_auto] items-center gap-4 md:gap-6 py-4"
          >
            <span className="min-w-0">
              <span className="block font-serif text-xl md:text-2xl leading-snug text-foreground group-hover:text-vermillion transition-colors">{s.name}</span>
              <span lang="kn" className="block text-gray-500 leading-normal mt-0.5">{s.nameKn}</span>
            </span>
            <span className="text-lg md:text-xl font-semibold text-foreground tabular-nums">₹{s.price.toLocaleString("en-IN")}</span>
            <ArrowRight size={19} className="text-saffron-600 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomeSevas() {
  const [sevas, setSevas] = useState<Seva[]>([]);
  // Live, so a price edited in /admin reaches an already-open page.
  useEffect(() => subscribeSevas(setSevas), []);

  const now = useNow();
  const next = now ? upcomingEvents(todayInIndia(now))[0] : undefined;
  const live = new Map(sevas.filter((s) => s.id).map((s) => [s.id as string, s]));

  const dayRows = next ? rowsFor(SEVAS_FOR_KIND[next.kind], live).slice(0, 5) : [];
  const anyRows = rowsFor(ANY_DAY, live);

  return (
    <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
      <div>
        <h3 className="font-serif text-2xl md:text-3xl text-vermillion leading-tight">{next ? `For ${next.title}` : "For Chaturthi days"}</h3>
        <p className="text-gray-600 mt-1.5 mb-5">{next ? longDate(next.date) : "Every fortnight"}</p>
        {next ? <SevaRows rows={dayRows} date={next.date} /> : <div className="h-[26rem]" />}
      </div>
      <div>
        <h3 className="font-serif text-2xl md:text-3xl text-vermillion leading-tight">For any day</h3>
        <p className="text-gray-600 mt-1.5 mb-5">Choose your own date when you book</p>
        <SevaRows rows={anyRows} />
        <Link
          href="/sevas"
          data-press
          className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-foreground/30 px-7 py-3.5 font-semibold text-foreground hover:bg-foreground hover:text-ivory transition-colors"
        >
          See every seva <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
