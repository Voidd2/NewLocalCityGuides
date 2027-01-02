import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { leidenHub, leidenTrial } from "@/data/city-pages";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import { asLocale, createDynamicMetadata, localizedUrl, SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };
const image = "/images/leiden/koornbrug.webp";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = asLocale((await params).locale);
  return createDynamicMetadata({
    locale,
    title: leidenHub.title[locale],
    description: leidenHub.description[locale],
    path: "/leiden",
    image,
    index: true,
  });
}

export default async function LeidenPage({ params }: Props) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const burcht = publicEntities.find((entry) => entry.sourceId === "L001")!;
  const options = [
    { name: leidenHub.filmTitle[locale], href: "/trial", description: leidenHub.film[locale] },
    { name: leidenHub.stopTitle[locale], description: leidenTrial.arrival[locale] },
    { name: leidenHub.guideTitle[locale], href: "/pricing", description: leidenHub.guide[locale] },
  ];

  return (
    <div className="walk-wrap pt-4 pb-14 md:pt-7 md:pb-20">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "TouristDestination",
        name: "Leiden",
        description: leidenHub.description[locale],
        url: localizedUrl(locale, "/leiden"),
        image: `${SITE_URL}${image}`,
        includesAttraction: {
          "@type": "TouristAttraction",
          name: "De Burcht",
          description: leidenHub.burcht[locale],
          url: localizedUrl(locale, publicEntityPath(burcht)),
        },
      }} />
      <Breadcrumbs locale={locale} items={[{ label: "Leiden" }]} />

      <header className="mt-6 grid items-center gap-8 md:mt-9 md:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <p className="walk-label">{leidenHub.eyebrow[locale]}</p>
          <h1 className="mt-3 text-balance font-display text-[clamp(2rem,5vw,4.75rem)] leading-[1.06] font-medium tracking-[-0.045em] text-navy-800">
            {leidenHub.heading[locale]}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-700 md:text-lg">{leidenHub.intro[locale]}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/trial" className="walk-button">
              {leidenTrial.start[locale]} <ArrowRight size={18} aria-hidden />
            </Link>
            <Link href={leidenTrial.sampleHref} className="walk-text-link whitespace-normal!">{leidenTrial.sample[locale]}</Link>
          </div>
          <p className="mt-2 text-sm text-navy-700">{leidenHub.trialHint[locale]}</p>
        </div>
        <Image
          src={image}
          alt={leidenHub.imageAlt[locale]}
          width={1280}
          height={906}
          preload
          sizes="(min-width: 1100px) 545px, (min-width: 768px) 48vw, 95vw"
          className="aspect-[16/9] w-full rounded-3xl object-cover md:aspect-[4/3]"
        />
      </header>

      <section className="mt-12 md:mt-20">
        <h2 className="font-display text-3xl font-medium tracking-tight text-navy-800 md:text-4xl">{leidenHub.accessTitle[locale]}</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
          {options.map(({ name, href, description }, index) => (
            <li key={name} className="border-t border-navy-800/20 pt-3">
              <h3 className="flex min-h-11 items-center gap-3 font-display text-2xl font-medium text-navy-800">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-800 font-sans text-sm font-bold text-white" aria-hidden>{index + 1}</span>
                {href ? (
                  <Link href={href} className="flex min-h-11 flex-1 items-center gap-3 hover:text-orange-600">
                    {name}
                    <ArrowRight className="ml-auto shrink-0" size={19} aria-hidden />
                  </Link>
                ) : name}
              </h3>
              <p className="mt-2 leading-7 text-navy-700">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 md:mt-16">
        <h2 className="font-display text-3xl font-medium tracking-tight text-navy-800 md:text-4xl">{leidenHub.moreTitle[locale]}</h2>
        <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
          {leidenHub.links.map(({ href, title }) => (
            <li key={href} className="border-t border-navy-800/20">
              <Link href={href} className="flex min-h-14 items-center justify-between gap-3 py-3 font-semibold text-navy-800 hover:text-orange-600">
                {title[locale]} <ArrowRight size={18} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
