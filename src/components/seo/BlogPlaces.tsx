import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getBlogPlaces } from "@/data/blog-places";
import { museumImages, museumIntro } from "@/data/museum-intro";
import { VisitActions } from "../activiteiten/VisitActions";
import { placePreview } from "@/lib/place-previews";
import type { Locale } from "@/i18n/config";

export function BlogPlaces({ slug, locale, member }: {
  slug: string;
  locale: Locale;
  member: boolean;
}) {
  const places = getBlogPlaces(slug).filter((place) => member || placePreview(place.id));
  if (!places.length) return null;
  const museums = slug === "best-museums-leiden";
  const visit = {
    nl: "Vier musea om te ontdekken",
    en: "Four museums to explore",
    de: "Vier Museen zum Entdecken",
  }[locale];
  const labels = {
    nl: { title: "Van verhaal naar plek", intro: "Deze plekken in Leiden sluiten aan op je wandeling. Bekijk het verhaal of open de locatie op de kaart.", detail: "Ontdek deze plek", map: "Bekijk op de kaart" },
    en: { title: "From story to place", intro: "Bring your Leiden walk to life with these places. Explore their stories or find them on the map.", detail: "Explore this place", map: "View on the map" },
    de: { title: "Von der Geschichte zum Ort", intro: "Entdecke diese Orte bei deinem Spaziergang durch Leiden. Lies ihre Geschichten oder finde sie auf der Karte.", detail: "Diesen Ort entdecken", map: "Auf der Karte ansehen" },
  }[locale];
  return <section className="my-12 border-y border-warm-200 py-8">
    <h2 className="text-2xl font-bold text-navy-800">{museums ? visit : labels.title}</h2>
    {!museums && member && <p className="mt-3 text-sm leading-6 text-slate-600">{labels.intro}</p>}
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {places.map(place => {
        const exhibit = museumImages[place.id];
        const intro = museumIntro[place.id]?.[locale];
        return (
          <figure key={place.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-warm-200 bg-white">
            <div className="relative aspect-[4/3]">
              <Image src={exhibit?.src ?? place.image} alt={exhibit?.alt[locale] ?? place.name + ", Leiden"} fill sizes="(min-width: 640px) 360px, 100vw" className="object-cover object-[50%_35%]" />
            </div>
            <figcaption className="flex flex-1 flex-col p-5">
              <h3 className="text-xl font-bold text-navy-800 [overflow-wrap:anywhere]">
                {placePreview(place.id) === "ticket" ? (
                  <Link href={place.href} className="inline-flex min-h-11 items-center underline underline-offset-4">{place.name} →</Link>
                ) : place.name}
              </h3>
              {intro && <p className="mt-2 text-base leading-6 text-slate-700">{intro}</p>}
              {placePreview(place.id) === "ticket" ? (
                <VisitActions id={place.id} placement="blog" name={place.name} locale={locale} href={place.href} />
              ) : <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3">
                <Link href={place.href} className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-800 underline underline-offset-4">
                  {labels.detail}<span className="sr-only"> {place.name}</span> →
                </Link>
                {member && (
                  <a href={"https://www.google.com/maps/search/?api=1&query=" + place.coords.lat + "," + place.coords.lng} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 underline underline-offset-4">{labels.map} ↗</a>
                )}
              </div>}
            </figcaption>
          </figure>
        );
      })}
    </div>
  </section>;
}
