import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, MapPin, Navigation } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TastingHours } from "@/components/planner/TastingHours";
import { JsonLd } from "@/components/seo/JsonLd";
import { schaapsvisPage as copy } from "@/data/city-pages";
import { getSchaapsvishandelUrl } from "@/data/external-sites";
import { schaapsvisLocations } from "@/data/schaapsvis";
import { asLocale, createDynamicMetadata, localizedUrl, SITE_URL } from "@/lib/seo";

const path = "/leiden/schaapsvishandel";
const { shop } = schaapsvisLocations;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  const locale = asLocale(value);
  return createDynamicMetadata({
    locale, title: copy.title[locale], description: copy.description[locale], path, image: shop.image, index: true,
  });
}

export default async function SchaapsvishandelPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  const locale = asLocale(value);
  setRequestLocale(locale);
  const officialWebsite = getSchaapsvishandelUrl(locale);
  const locations = ["shop", "wednesday", "saturday"] as const;

  return (
    <article className="walk-wrap py-8 md:py-12">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: "Schaapsvishandel",
        description: copy.description[locale],
        url: officialWebsite,
        mainEntityOfPage: localizedUrl(locale, path),
        image: shop.image ? `${SITE_URL}${shop.image}` : undefined,
        foundingDate: "1938",
        address: { "@type": "PostalAddress", streetAddress: "Herenstraat 48", addressLocality: "Leiden", addressCountry: "NL" },
        geo: { "@type": "GeoCoordinates", latitude: shop.coords.lat, longitude: shop.coords.lng },
      }} />
      <Breadcrumbs locale={locale} items={[{ label: "Leiden", href: "/leiden" }, { label: "Schaapsvishandel" }]} />
      <header className="my-8 grid items-center gap-8 lg:my-12 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-orange-700">
            <MapPin size={16} aria-hidden /> Herenstraat 48 · Leiden
          </span>
          <h1 className="mt-4 font-display text-[clamp(1.95rem,5.1vw,4.7rem)] leading-[1.06] tracking-tight [overflow-wrap:anywhere]">
            {copy.title[locale]}
          </h1>
          <p className="mt-5 max-w-xl leading-7 text-slate-600 md:text-lg">{copy.intro[locale]}</p>
          <a href={officialWebsite} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
            {copy.official[locale]} <ArrowUpRight size={17} aria-hidden />
          </a>
        </div>
        {shop.image && <Image
          src={shop.image}
          alt="Schaapsvishandel · Herenstraat 48, Leiden"
          width={1280}
          height={954}
          sizes="(min-width: 1024px) 40vw, 88vw"
          className="w-full rounded-3xl"
        />}
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {locations.map((key) => {
          const spot = schaapsvisLocations[key];
          const target = encodeURIComponent(spot.address.split(" · ")[0]);
          return (
            <section key={key} className="flex flex-col items-start rounded-2xl border border-warm-200 bg-white p-5 md:p-6">
              <h2 className="font-display text-2xl leading-tight">{copy[key][locale]}</h2>
              <p className="mt-3 font-semibold">{spot.address}</p>
              <TastingHours id={spot.id} locale={locale} />
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${target}&travelmode=walking`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${copy.mapCta[locale]} · ${spot.address} · Google Maps`}
                className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-navy-900 px-5 text-sm font-semibold text-white hover:bg-navy-700"
              >
                <Navigation size={16} aria-hidden />{copy.mapCta[locale]}
              </a>
            </section>
          );
        })}
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">{copy.footnote[locale]}</p>
      <Link href="/blog/leiden-market-days-schaapsvishandel" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-orange-700">
        {copy.marketGuide[locale]} <ArrowRight size={18} aria-hidden />
      </Link>
    </article>
  );
}
