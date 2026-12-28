import { museumImages, museumIntro } from "@/data/museum-intro";
import { VisitActions } from "../activiteiten/VisitActions";
import { MuseumPhoto } from "@/components/ontdek/MuseumPhoto";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { JsonLd } from "@/components/seo/JsonLd";
import { TicketPanel } from "@/components/activiteiten/Tickets";
import { FilmLibraryLink } from "@/components/location/FilmLibraryLink";
import { archivalImages } from "@/data/archival-images";
import { ticketFor } from "@/data/affiliate-offers";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import type { Locale } from "@/i18n/config";
import { MemberLink as Link } from "../guide/MemberNavigation";
import { sampleLink, sampleWalk } from "@/lib/sample-walk";
import { featuredPlaces, highlightCopy, placePreview, previewName } from "@/lib/place-previews";
import { localizedUrl, SITE_URL } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { publicVisitTips } from "@/data/public-visit-tips";

function More({ locale }: { locale: Locale }) {
  const t = useTranslations();
  return (
    <aside className="guide-band">
      <div>
        <h2>{t("nav.cityGuide")}</h2>
        <p>{highlightCopy[locale].guide}</p>
      </div>
      <Link href="/pricing" className="walk-text-link">
        {t("walk.unlock")} <ArrowRight size={18} />
      </Link>
    </aside>
  );
}

export function PlaceHighlights({ locale }: { locale: Locale }) {
  const t = useTranslations();
  const copy = highlightCopy[locale];
  const stops = featuredPlaces.map((id) => publicEntities.find((e) => e.sourceId === id)!);
  return (
    <div className="walk-wrap guide-page">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: copy.title,
        itemListElement: stops.map((place, i) => ({
          "@type": "ListItem", position: i + 1, name: place.name, url: localizedUrl(locale, publicEntityPath(place)),
        })),
      }} />
      <p className="walk-label">{t("nav.ontdek")}</p>
      <h1 className="story-heading">{copy.title}</h1>
      <p className="guide-intro">{copy.description}</p>
      <Link href="/trial" className="walk-button mt-5">{t("guideGate.trial")} <ArrowRight size={18} /></Link>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {stops.map((place) => (
          <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-navy-900/10 bg-white" key={place.key}>
            <Link href={publicEntityPath(place)} className="grow">
              {place.image && <div className="relative aspect-[2/1]">
                <Image src={museumImages[place.sourceId]?.src ?? place.image} fill alt={museumImages[place.sourceId]?.alt[locale] ?? ""} sizes="(min-width:768px) 30vw, 90vw" className="object-cover" />
                {archivalImages.has(place.sourceId) && <span className="archive-label">{t("walk.archive")}</span>}
              </div>}
              <div className="px-5 pt-4 pb-2">
                <h2 className="flex items-center justify-between gap-2 font-display text-2xl">
                  {place.name} <ArrowRight size={18} />
                </h2>
                <p className="mt-2 leading-6">{placePreview(place.sourceId) === "highlight" ? place.intro[locale] : museumIntro[place.sourceId]?.[locale] ?? t("tickets.desc." + place.sourceId)}</p>
              </div>
            </Link>
            <div className="px-5 pb-5">
              {placePreview(place.sourceId) === "ticket" && (
                <VisitActions id={place.sourceId} placement="discover" name={place.name} locale={locale} href={publicEntityPath(place)} />
              )}
            </div>
          </article>
        ))}
      </div>
      <More locale={locale} />
    </div>
  );
}

export function PlaceTeaser({ id, locale }: { id: string; locale: Locale }) {
  const t = useTranslations();
  const preview = placePreview(id);
  const entity = publicEntities.find((e) => e.sourceId === id);
  if (!preview || !entity) return null;
  const index = sampleWalk.findIndex((s) => s.id === id);
  const name = previewName(id, entity.name, locale);
  const tip = publicVisitTips[id]?.[locale];
  const offer = preview === "ticket" && ticketFor(id, locale, "place");
  return (
    <div className="walk-wrap detail-preview">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name, inLanguage: locale, url: localizedUrl(locale, publicEntityPath(entity)),
        description: tip, image: entity.image ? SITE_URL + entity.image : undefined,
        about: id === "L041" ? { "@type": "TouristTrip", name } : { "@type": "Place", name },
      }} />
      <Breadcrumbs locale={locale} className="mb-5" items={[
        { label: "Leiden", href: "/leiden" },
        { label: t("entityPage.allPlaces"), href: "/leiden/places" },
        { label: name },
      ]} />
      <div className="story-layout">
        <section>
          <p className="walk-label">{t("entityPage.sections." + entity.section)}</p>
          <h1 className="story-heading">{id === "L029" ? "Naturalis" : name}</h1>
          {preview === "highlight" && <p className="story-intro">{entity.intro[locale]}</p>}
          {tip && <p className="my-4 max-w-prose text-base leading-7 text-slate-700">{tip}</p>}
          {offer && offer.sponsored && <p className="mb-4 text-base text-navy-900">{t("tickets.independent")}</p>}
          {offer && <TicketPanel id={entity.sourceId} placement="place" />}
          <div className="walk-actions">
            <Link href={index < 0 ? "/trial" : sampleLink(index)} className="walk-button">
              {t(index < 0 ? "guideGate.trial" : "sample.try")} <ArrowRight size={18} />
            </Link>
            <FilmLibraryLink id={id} />
          </div>
        </section>
        {entity.image && (museumImages[id] ? <MuseumPhoto id={id} exterior={entity.image} name={name} /> : <div className="detail-photo">
          <Image src={entity.image} alt={entity.name} fill priority sizes="(min-width:860px) 44vw, 95vw" className="object-cover" />
          {archivalImages.has(entity.sourceId) && <span className="archive-label">{t("walk.archive")}</span>}
        </div>)}
      </div>
      <More locale={locale} />
    </div>
  );
}
