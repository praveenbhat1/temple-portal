"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, X } from "lucide-react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { checkAdminStatus } from "@/lib/auth";

const NAV_LINKS = [
  { name: "Calendar", kn: "ಪಂಚಾಂಗ", href: "/calendar" },
  { name: "Track seva", kn: "ನಿಮ್ಮ ಸೇವೆ", href: "/track-booking" },
  { name: "Gallery", kn: "ಚಿತ್ರಗಳು", href: "/gallery" },
  { name: "News", kn: "ಪ್ರಕಟಣೆಗಳು", href: "/announcements" },
  { name: "About", kn: "ಇತಿಹಾಸ", href: "/about" },
  { name: "Donate", kn: "ದೇಣಿಗೆ", href: "/donate" },
  { name: "Contact", kn: "ಸಂಪರ್ಕ", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        setIsAdmin(user ? await checkAdminStatus(user.email) : false);
      }),
    []
  );

  // While the phone menu is open: no scrolling behind it, and Escape closes it.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  // The admin portal has its own chrome and gets the whole viewport.
  if (pathname?.startsWith("/admin")) return null;

  const close = () => setIsOpen(false);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-[210] h-16 md:h-20 bg-cream/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto h-full px-5 md:px-10 flex items-center justify-between gap-6">
          <Link href="/" onClick={close} className="flex items-center gap-3 min-w-0">
            <Image src="/ganapathi-logo-sm.jpg" alt="" width={44} height={44} className="w-10 h-10 md:w-11 md:h-11 rounded-full shrink-0 border border-gray-200" />
            <span className="leading-tight">
              <span className="block font-serif text-lg md:text-xl text-vermillion whitespace-nowrap">Sri Vinayaka</span>
              <span className="block text-sm text-gray-600">Sunkadakatte</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:flex items-center gap-6 xl:gap-8">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`py-2 font-medium whitespace-nowrap border-b-2 transition-colors ${
                    active ? "text-vermillion border-gold-400" : "text-gray-700 border-transparent hover:text-vermillion"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {isAdmin && (
              <Link href="/admin" aria-label="Admin dashboard" title="Admin dashboard" className="p-2 text-gray-700 hover:text-vermillion">
                <LayoutDashboard size={19} />
              </Link>
            )}
            <Link href="/sevas" data-press className="rounded-full bg-vermillion px-6 py-2.5 font-semibold text-ivory whitespace-nowrap hover:bg-foreground transition-colors">
              Book a seva
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            className="lg:hidden -mr-2.5 w-11 h-11 flex items-center justify-center text-foreground"
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </header>

      {/* Outside the header: its backdrop-filter would otherwise become the
          containing block for this fixed panel. `invisible` keeps the closed
          menu out of the tab order. */}
      <nav
        id="mobile-menu"
        aria-label="Main"
        className={`lg:hidden fixed inset-0 z-[200] bg-cream overflow-y-auto px-5 md:px-10 pt-20 md:pt-28 pb-8 transition-[opacity,visibility] duration-200 ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <ul>
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="border-b border-gray-200">
              <Link
                href={link.href}
                onClick={close}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`flex items-baseline justify-between gap-4 py-3 font-serif text-2xl ${pathname === link.href ? "text-vermillion" : "text-foreground"}`}
              >
                {link.name}
                <span lang="kn" className="text-lg text-gray-500">{link.kn}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/sevas" onClick={close} className="mt-6 block rounded-full bg-vermillion py-4 text-center text-lg font-semibold text-ivory">
          Book a seva
        </Link>
        {isAdmin && (
          <Link href="/admin" onClick={close} className="mt-3 flex items-center justify-center gap-2 py-3 font-semibold text-gray-700">
            <LayoutDashboard size={18} /> Admin dashboard
          </Link>
        )}
      </nav>
    </>
  );
}
