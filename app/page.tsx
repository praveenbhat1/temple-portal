import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import Garland from "@/components/Garland";
import NotificationButton from "@/components/NotificationButton";
import TempleEntrance from "@/components/TempleEntrance";
import DarshanStatus from "@/components/home/DarshanStatus";
import HomeGallery from "@/components/home/HomeGallery";
import HomeNotice from "@/components/home/HomeNotice";
import HomeSevas from "@/components/home/HomeSevas";
import NextSacredDay from "@/components/home/NextSacredDay";
import { DARSHAN_SESSIONS, clock } from "@/lib/darshan";
import { TEMPLE_CONTACT, WHATSAPP_LINK } from "@/lib/templeContact";
import heroPhoto from "@/public/original-hero.jpg";

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <TempleEntrance />

      {/* ── The murti ── */}
      <section className="pt-16 md:pt-20 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:min-h-[min(100svh,60rem)]">
        <div className="lg:order-2 flex items-center justify-center px-5 md:px-10 lg:pl-0 pt-9 md:pt-12 lg:py-12">
          <div className="relative w-full max-w-[300px] md:max-w-[420px] xl:max-w-[460px] aspect-[4/5]">
            <div className="absolute inset-0 rounded-full bg-gold-400/20 blur-[60px] md:blur-[100px]" aria-hidden="true" />
            <div className="relative w-full h-full overflow-hidden rounded-t-full rounded-b-[3rem] md:rounded-b-[4rem] border-[10px] md:border-[16px] border-foreground shadow-[0_30px_70px_-18px_rgba(51,19,15,0.45)]">
              <Image
                src={heroPhoto}
                placeholder="blur"
                alt="The black stone murti of Sri Vinayaka with a silver face, dressed with chrysanthemums and a rose"
                fill
                priority
                sizes="(min-width: 1280px) 460px, (min-width: 768px) 420px, 300px"
                className="object-cover"
              />
            </div>
            <div className="absolute -top-2 -right-1 md:-top-4 md:-right-4 w-14 h-14 md:w-16 md:h-16 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center animate-bounce [animation-duration:3s]" aria-hidden="true">
              <Image src="/ganapathi-logo-sm.jpg" alt="" width={40} height={40} className="w-9 h-9 object-contain" />
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center px-5 md:px-10 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pr-14 py-9 md:py-14">
          <p lang="kn" className="font-serif text-vermillion text-[1.75rem] md:text-4xl xl:text-[2.75rem] leading-[1.6]">
            ಸುಂಕದಕಟ್ಟೆ ಶ್ರೀ ವಿನಾಯಕ
          </p>
          <h1 className="font-serif text-foreground text-[2.6rem] md:text-7xl lg:text-6xl xl:text-[4.75rem] leading-[1.04] tracking-[-0.02em] mt-3 md:mt-4">
            <span className="block">Sunkadakatte</span> Sri Vinayaka Temple
          </h1>
          <p className="mt-5 md:mt-7 text-lg md:text-xl text-gray-600 leading-relaxed max-w-[34rem] text-pretty">
            A murti believed to be nearly 700 years old, found in the waters of the Swarna River and worshipped here in Udupi ever since.
          </p>
          <div className="mt-7 md:mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href="/sevas"
              data-press
              className="inline-flex items-center gap-2.5 rounded-full bg-vermillion px-8 py-4 text-lg font-semibold text-ivory hover:bg-foreground transition-colors"
            >
              Book a seva <ArrowRight size={19} />
            </Link>
            <Link href="/contact" className="py-2 text-lg font-semibold text-foreground underline decoration-gold-600 decoration-2 underline-offset-[6px] hover:text-saffron-700 transition-colors">
              Plan your visit
            </Link>
          </div>
          <DarshanStatus className="mt-7 md:mt-9 text-gray-700 font-medium" />
        </div>
      </section>

      {/* ── Today ── */}
      <section aria-label="Darshan hours, next sacred day and location" className="bg-foreground text-ivory">
        <Garland />
        <div className="max-w-7xl mx-auto px-5 md:px-10 pt-8 pb-12 md:pt-10 md:pb-16 grid md:grid-cols-3 gap-10 md:gap-0 md:divide-x divide-ivory/15">
          <div className="md:pr-10">
            <h2 className="text-gold-400 font-sans font-semibold mb-3">Darshan</h2>
            {DARSHAN_SESSIONS.map((s) => (
              <p key={s.name} className="font-serif text-2xl md:text-[1.7rem] leading-snug whitespace-nowrap">
                {clock(s.opens)} to {clock(s.closes)}
              </p>
            ))}
            <p className="text-ivory/75 mt-2">Every day</p>
          </div>
          <div className="md:px-10">
            <h2 className="text-gold-400 font-sans font-semibold mb-3">Next sacred day</h2>
            <NextSacredDay />
          </div>
          <div className="md:pl-10">
            <h2 className="text-gold-400 font-sans font-semibold mb-3">Where</h2>
            <p className="font-serif text-2xl md:text-3xl leading-tight">Kallianpur Main Road, Udupi</p>
            <p className="text-ivory/75 mt-2">Near Santhekatte, 576115</p>
            <Link href="/contact" className="inline-flex items-center gap-2 mt-4 py-1 text-gold-400 font-semibold hover:text-gold-200 transition-colors">
              Map and phone <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Sevas ── */}
      <section className="reveal max-w-7xl mx-auto px-5 md:px-10 py-16 md:py-24">
        <h2 className="font-serif text-4xl md:text-6xl text-foreground leading-[1.05] tracking-[-0.015em] max-w-[16ch]">Offer a seva from wherever you are</h2>
        <p className="mt-4 mb-10 md:mb-14 text-lg text-gray-600 leading-relaxed max-w-[38rem]">
          Choose a seva, give the devotee&apos;s name and pay by UPI. The receipt comes to you straight away.
        </p>
        <HomeSevas />
      </section>

      <HomeNotice />

      {/* ── The name ── */}
      <section className="reveal max-w-7xl mx-auto px-5 md:px-10 py-16 md:py-24 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-20 items-center">
        <Image
          src="/about-legacy.jpg"
          alt="The sanctum dressed in marigold, rose and jasmine garlands, with brass lamps on either side"
          width={638}
          height={1024}
          sizes="(min-width: 1024px) 34vw, 92vw"
          className="w-full max-w-[460px] aspect-[4/5] object-cover rounded-lg"
        />
        <div>
          <h2 className="font-serif text-4xl md:text-6xl text-foreground leading-[1.05] tracking-[-0.015em]">
            Travellers stopped here to pay a toll, and to <em className="text-vermillion">pray</em>
          </h2>
          <div className="mt-6 md:mt-8 space-y-4 text-lg text-gray-600 leading-relaxed max-w-[38rem]">
            <p>
              The name Sunkadakatte is believed to come from <i lang="kn-Latn">sunka</i>, a toll. A collection point once stood on the trade route beside the temple, and people offered prayers to Lord Vinayaka before going on.
            </p>
            <p>
              Devotees still come before a beginning: a marriage, a new vehicle, a child&apos;s first letters.
            </p>
          </div>
          <Link href="/about" className="inline-flex items-center gap-2 mt-7 py-1 text-lg font-semibold text-saffron-700 hover:text-saffron-900 transition-colors">
            Read the temple&apos;s history <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* ── Photographs ── */}
      <section className="reveal pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-5 md:px-10 mb-7 md:mb-9 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-4xl md:text-6xl text-foreground leading-[1.05] tracking-[-0.015em]">From the sanctum</h2>
          <Link href="/gallery" className="inline-flex items-center gap-2 py-1 text-lg font-semibold text-saffron-700 hover:text-saffron-900 transition-colors">
            Open the gallery <ArrowRight size={19} />
          </Link>
        </div>
        <HomeGallery />
      </section>

      {/* ── Stay in touch ── */}
      <section className="reveal border-t border-gray-200 bg-ivory">
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-14 md:py-20 grid lg:grid-cols-2 gap-8 lg:gap-20 items-center">
          <div>
            <h2 className="font-serif text-3xl md:text-5xl text-foreground leading-[1.1]">Hear from the temple</h2>
            <p className="mt-4 text-lg text-gray-600 leading-relaxed max-w-[34rem]">
              Get festival timings and announcements on your phone, or join the devotees&apos; WhatsApp community. For anything else, call{" "}
              <a href={TEMPLE_CONTACT.phoneHref} className="font-semibold text-saffron-700 whitespace-nowrap hover:text-saffron-900">{TEMPLE_CONTACT.phoneDisplay}</a>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-5 lg:justify-end">
            {WHATSAPP_LINK && (
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                data-press
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-foreground px-7 py-4 font-semibold text-ivory hover:bg-vermillion transition-colors"
              >
                <MessageCircle size={19} /> Join on WhatsApp
              </a>
            )}
            <NotificationButton />
          </div>
        </div>
      </section>
    </div>
  );
}
