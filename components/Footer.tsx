"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Garland from "@/components/Garland";
import { DARSHAN_SESSIONS, clock } from "@/lib/darshan";
import { TEMPLE_CONTACT, WHATSAPP_LINK } from "@/lib/templeContact";

const LINKS = [
  { name: "Book a seva", href: "/sevas" },
  { name: "Seva calendar", href: "/calendar" },
  { name: "Track your seva", href: "/track-booking" },
  { name: "Donate", href: "/donate" },
  { name: "Gallery", href: "/gallery" },
  { name: "News", href: "/announcements" },
  { name: "About the temple", href: "/about" },
  { name: "Plan your visit", href: "/contact" },
];

const LINK = "inline-block py-1.5 text-ivory/80 hover:text-gold-400 transition-colors";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <footer className="bg-foreground text-ivory">
      <Garland />
      <div className="max-w-7xl mx-auto px-5 md:px-10 pt-10 md:pt-14 pb-10 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
        <div>
          <p lang="kn" className="font-serif text-2xl md:text-3xl text-gold-400 leading-snug">ಸುಂಕದಕಟ್ಟೆ ಶ್ರೀ ವಿನಾಯಕ ದೇವಸ್ಥಾನ</p>
          <p className="font-serif text-xl mt-1">{TEMPLE_CONTACT.name}</p>
          <address className="not-italic mt-5 text-ivory/80 leading-relaxed max-w-[22rem]">
            {TEMPLE_CONTACT.address}
            <br />
            <a href={TEMPLE_CONTACT.phoneHref} className={LINK}>{TEMPLE_CONTACT.phoneDisplay}</a>
          </address>
          {WHATSAPP_LINK && (
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className={LINK}>Join us on WhatsApp</a>
          )}
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6">
            {LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className={LINK}>{l.name}</Link></li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-serif text-xl text-gold-400 mb-3">Darshan, every day</h2>
          <dl className="space-y-3 text-ivory/80">
            {DARSHAN_SESSIONS.map((s) => (
              <div key={s.name}>
                <dt className="text-ivory font-medium">{s.name}</dt>
                <dd>{clock(s.opens)} to {clock(s.closes)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 md:px-10 py-6 border-t border-ivory/15 flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm text-ivory/70">
        <p>© 2026 {TEMPLE_CONTACT.name}</p>
        {/* Razorpay requires these to be reachable from every page. */}
        <nav aria-label="Policies" className="flex flex-wrap gap-x-6">
          <Link href="/privacy-policy" className="py-1.5 hover:text-gold-400 transition-colors">Privacy</Link>
          <Link href="/terms" className="py-1.5 hover:text-gold-400 transition-colors">Terms &amp; Conditions</Link>
          <Link href="/refund-policy" className="py-1.5 hover:text-gold-400 transition-colors">Refund &amp; Cancellation</Link>
        </nav>
      </div>
    </footer>
  );
}
