import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { TEMPLE_CONTACT } from "@/lib/templeContact";

export const metadata: Metadata = {
  title: "History & Significance | Sunkadakatte Sri Vinayaka Temple",
  description:
    "The nearly 700-year-old murti found in the Swarna River, how Sunkadakatte got its name, and the people who serve the temple today.",
};

const H2 = "font-serif text-3xl md:text-5xl text-foreground leading-[1.1] tracking-[-0.01em]";
const PROSE = "mt-5 md:mt-7 space-y-5 text-lg text-gray-600 leading-relaxed max-w-[38rem]";

const TRUSTEES = [
  {
    name: "Shri Tonse Satish Rao",
    image: "/trustees/tonse-satish-rao.png",
    desc: "Serving the temple and devotees with dedication, humility, and spiritual vision.",
  },
  {
    name: "Shri Anand Karnad",
    image: "/trustees/anand-karnad.png",
    desc: "Preserving the sacred traditions and cultural heritage of the temple for future generations.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-cream pt-28 md:pt-36">
      <PageHeader kn="ಇತಿಹಾಸ" title="History and significance">
        A home of Lord Vinayaka in Kalyanpura, worshipped by generations of families along the Swarna River.
      </PageHeader>

      <div className="max-w-6xl mx-auto px-5 md:px-10 space-y-20 md:space-y-28 pb-20 md:pb-28">
        <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-20 items-center">
          <div>
            <h2 className={H2}>Found in the river</h2>
            <div className={PROSE}>
              <p>
                In the sacred town of Kalyanpura, Sunkadakatte Sri Vinayaka Temple is home to an idol of Lord Vinayaka believed to date back nearly 700 years, to the Vijayanagara era.
              </p>
              <p>
                According to local belief, the idol was discovered centuries ago in the holy waters of the Swarna River by the ancestors of the region. Guided by spiritual vision and devotion, they consecrated it at the present location, where it continues to bless devotees with peace, prosperity, and protection.
              </p>
            </div>
          </div>
          <Image
            src="/about-legacy.jpg"
            alt="The sanctum dressed in marigold, rose and jasmine garlands, with brass lamps on either side"
            width={638}
            height={1024}
            sizes="(min-width: 1024px) 460px, 92vw"
            className="w-full max-w-[460px] h-auto rounded-lg lg:justify-self-end"
          />
        </section>

        <section className="grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-20 items-center">
          <Image
            src="/about-significance.jpg"
            alt="The silver-faced murti behind strings of marigold, jasmine and purple chrysanthemum"
            width={768}
            height={1024}
            sizes="(min-width: 1024px) 460px, 92vw"
            className="w-full max-w-[460px] h-auto rounded-lg order-last lg:order-first"
          />
          <div>
            <h2 className={H2}>Before every beginning</h2>
            <div className={PROSE}>
              <p>
                Lord Vinayaka is worshipped here as the remover of obstacles and granter of wisdom. People from the surrounding villages and from far away seek his blessings before the important moments in their lives: marriages, new vehicles, family events.
              </p>
              <p>
                The temple follows traditional Vedic rituals and Agama practices, passed down through generations. Its best-known observances are the monthly Sankashti pooja and the Vinayaka Chaturthi Mahotsava, when hundreds of devotees gather for prayer and prasada.
              </p>
            </div>
            <Link href="/calendar" className="inline-flex items-center gap-2 mt-6 py-1 text-lg font-semibold text-saffron-700 hover:text-saffron-900 transition-colors">
              See the coming sacred days <ArrowRight size={19} />
            </Link>
          </div>
        </section>

        <section className="border-y border-gray-300 py-12 md:py-20 grid lg:grid-cols-[0.85fr_1.15fr] gap-6 lg:gap-20">
          <h2 className={H2}>
            <span lang="kn" className="block text-vermillion leading-normal">ಸುಂಕ</span>
            The toll in the name
          </h2>
          <div className="space-y-5 text-lg text-gray-600 leading-relaxed max-w-[38rem]">
            <p>
              The name Sunkadakatte is believed to come from the toll collection point (sunka) that once existed along an important trade route near the temple. Travelers would stop to offer prayers to Lord Vinayaka before continuing their journeys, and the place took its name from them.
            </p>
            <p>
              Today the temple is a place of worship and a landmark that keeps the cultural memory of the region.
            </p>
          </div>
        </section>
      </div>

      <section className="bg-foreground text-ivory">
        <div className="max-w-6xl mx-auto px-5 md:px-10 py-16 md:py-24">
          <h2 className="font-serif text-3xl md:text-5xl leading-[1.1]">Those who serve the temple</h2>

          <div className="mt-10 md:mt-14 grid md:grid-cols-[15rem_1fr] gap-7 md:gap-12 items-center">
            <Image
              src="/priest/manjunath-bhat.jpg"
              alt="Vedamurthy Manjunath Bhat"
              width={480}
              height={480}
              sizes="240px"
              className="w-48 md:w-60 aspect-square object-cover rounded-lg"
            />
            <div>
              <h3 className="font-serif text-2xl md:text-4xl text-gold-400 leading-tight">Vedamurthy Manjunath Bhat</h3>
              <p className="mt-1.5 font-semibold">Chief temple priest</p>
              <p className="mt-4 text-lg text-ivory/80 leading-relaxed max-w-[40rem]">
                Performs the daily worship, traditional poojas and Vedic rituals for devotees visiting the temple, with devotion and discipline.
              </p>
              <a href={TEMPLE_CONTACT.phoneHref} className="inline-block mt-4 py-1 text-lg font-semibold text-gold-400 hover:text-gold-200 transition-colors">
                {TEMPLE_CONTACT.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="mt-14 md:mt-16 pt-10 md:pt-12 border-t border-ivory/15 grid md:grid-cols-2 gap-10 md:gap-16">
            {TRUSTEES.map((t) => (
              <div key={t.name} className="flex gap-5 items-start">
                <Image src={t.image} alt={t.name} width={192} height={192} sizes="96px" className="w-24 h-24 object-cover rounded-lg shrink-0" />
                <div>
                  <h3 className="font-serif text-2xl leading-tight">{t.name}</h3>
                  <p className="mt-1 font-semibold text-gold-400">Trustee</p>
                  <p className="mt-2 text-ivory/80 leading-relaxed">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
