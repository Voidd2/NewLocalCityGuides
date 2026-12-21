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
import { Link } from "@/i18n/navigation";
import { sampleLink, sampleWalk } from "@/lib/sample-walk";
import { highlightCopy, placePreview } from "@/lib/place-previews";
import { localizedUrl } from "@/lib/seo";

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
  const stops = sampleWalk.map((stop) => publicEntities.find((e) => e.sourceId === stop.id)!);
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
      <p className="walk-label">{t("walk.free")}</p>
      <h1 className="story-heading">{copy.title}</h1>
      <p className="guide-intro">{copy.description}</p>
      <Link href="/sample" className="walk-button mt-5">{t("sample.try")} <ArrowRight size={18} /></Link>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {stops.map((place) => (
          <Link className="overflow-hidden rounded-2xl border border-navy-900/10 bg-white" key={place.key} href={publicEntityPath(place)}>
            {place.image && <div className="relative aspect-[2/1]">
              <Image src={place.image} fill alt="" sizes="(min-width:768px) 30vw, 90vw" className="object-cover" />
              {archivalImages.has(place.sourceId) && <span className="archive-label">{t("walk.archive")}</span>}
            </div>}
            <div className="p-5">
              <h2 className="flex items-center justify-between gap-2 font-display text-2xl">
                {place.name} <ArrowRight size={18} />
              </h2>
              <p className="mt-2 text-sm leading-6">{place.intro[locale]}</p>
            </div>
          </Link>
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
  const offer = preview === "ticket" && ticketFor(id, locale, "place");
  return (
    <div className="walk-wrap detail-preview">
      <div className="story-layout">
        <section>
          <p className="walk-label">{t("entityPage.sections." + entity.section)}</p>
          <h1 className="story-heading">{entity.name}</h1>
          {preview === "highlight" && <p className="story-intro">{entity.intro[locale]}</p>}
          {offer && offer.sponsored && <p className="mb-4 text-base text-navy-900">{t("tickets.independent")}</p>}
          {offer && <TicketPanel id={entity.sourceId} placement="place" />}
          <div className="walk-actions">
            <Link href={index < 0 ? "/sample" : sampleLink(index)} className="walk-button">
              {t("sample.try")} <ArrowRight size={18} />
            </Link>
            <FilmLibraryLink id={id} />
          </div>
        </section>
        {entity.image && <div className="detail-photo">
          <Image src={entity.image} alt={entity.name} fill priority sizes="(min-width:860px) 44vw, 95vw" className="object-cover" />
          {archivalImages.has(entity.sourceId) && <span className="archive-label">{t("walk.archive")}</span>}
        </div>}
      </div>
      <More locale={locale} />
    </div>
  );
}
