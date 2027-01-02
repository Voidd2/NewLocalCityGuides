import { museumImages } from "@/data/museum-intro";
import { MuseumPhoto } from "@/components/ontdek/MuseumPhoto";
import { TicketPanel } from "@/components/activiteiten/Tickets";
import { ticketFor } from "@/data/affiliate-offers";
import { archivalImages } from "@/data/archival-images";
import { sampleWalk, sampleLink } from "@/lib/sample-walk";
import { WeeklyHours } from "@/components/ontdek/WeeklyHours";
import { SeenButton } from "@/components/location/SeenButton";
import { FilmLibraryLink } from "@/components/location/FilmLibraryLink";
import { TastingHours } from "@/components/planner/TastingHours";
import { isTastingStop } from "@/data/tastings";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowUpRight, Clock, Phone, Map, MapPin, Route } from "lucide-react";
import { MemberLink as Link } from "../guide/MemberNavigation";
import { EntityMemberPanel } from "./EntityMemberPanel";
import { JsonLd } from "./JsonLd";
import { Favourite } from "@/components/ontdek/PlaceCard";
import { localizedUrl, SITE_URL } from "@/lib/seo";
import { Directions, startHere } from "@/components/map/Directions";
import { nearbyPublicEntities, publicEntityPath, type PublicEntity } from "@/data/public-entities";
import { isLocationVideoPublished } from "@/data/video-status";
import { formatEventDates, localSpots } from "@/data/local-spots";
import type { Locale } from "@/i18n/config";

export function PublicEntityPage({ entity, locale }: { entity: PublicEntity; locale: Locale }) {
  const t = useTranslations();
  const ticket = ticketFor(entity.aliasOf ?? entity.sourceId, locale, "place");
  const nearby = nearbyPublicEntities(entity);
  const freeStop = sampleWalk.findIndex((s) => s.id === entity.sourceId);
  const spot = entity.spotId ? localSpots.find((s) => s.id === entity.spotId) : null;
  const hasDetail = entity.intro[locale] !== entity.whyVisit[locale];
  const practicalInfo = (
    <>
      {entity.address && (
        <p>
          <MapPin size={18} />
          {entity.address}
        </p>
      )}
      {entity.visitDuration && (
        <p>
          <Clock size={18} />
          {entity.visitDuration}
        </p>
      )}
      {spot && isTastingStop(spot.id) ? (
        <TastingHours id={spot.id} locale={locale} />
      ) : (
        <WeeklyHours hours={spot?.hours} />
      )}
      {spot?.phone && (
        <div>
          <a className="walk-text-link" href={"tel:" + spot.phone.replace(/[^+0-9]/g, "")}>
            <Phone size={17} />
            {spot.phone}
          </a>
        </div>
      )}
      {entity.website && (
        <a className="walk-text-link" href={entity.website} rel="noreferrer" target="_blank">
          {t("walk.website")}
          <ArrowUpRight size={17} />
        </a>
      )}
      {entity.website && <p>{t("entityPage.verifyDetails")}</p>}
      {!entity.website && !entity.address && (
        <Link href="/city-guide-leiden" className="walk-text-link">
          {t("nav.cityGuide")}
          <ArrowUpRight size={16} />
        </Link>
      )}
    </>
  );
  const type = { museums: "Museum", attractions: "TouristAttraction", markets: "Place", local: "LocalBusiness" };
  const schema = {
    "@context": "https://schema.org",
    "@type": type[entity.section],
    name: entity.name,
    description: entity.intro[locale],
    url: localizedUrl(locale, publicEntityPath(entity)),
    image: entity.image ? SITE_URL + entity.image : undefined,
    address: entity.address,
    geo: entity.coords
      ? { "@type": "GeoCoordinates", latitude: entity.coords.lat, longitude: entity.coords.lng }
      : undefined,
  };
  return (
    <div className="walk-wrap detail-preview">
      <JsonLd data={schema} />
      <div className="story-top">
        <Link href="/ontdek" className="walk-text-link">
          <ArrowLeft size={17} />
          {t("walk.all")}
        </Link>
        <Favourite id={entity.aliasOf ?? entity.sourceId} name={entity.name} />
      </div>
      {ticket?.sponsored && <p className="mb-4 text-base text-navy-900">{t("tickets.independent")}</p>}
      <div className="story-layout">
        <section>
          <div className="walk-label">
            <MapPin size={16} />
            {t("entityPage.sections." + entity.section)}
          </div>
          <h1 className="story-heading">{entity.sourceId === "L029" ? "Naturalis" : entity.name}</h1>
          <p className="story-intro">{entity.intro[locale]}</p>
          {freeStop >= 0 && (
            <Link className="walk-text-link mt-3" href={sampleLink(freeStop, true)}>
              {t("storyPreview.quiz")}
              <ArrowUpRight size={18} />
            </Link>
          )}
          {hasDetail && <p>{entity.whyVisit[locale]}</p>}
          {spot?.eventDates && <p>{formatEventDates(spot.eventDates, locale)}</p>}
          <TicketPanel id={entity.aliasOf ?? entity.sourceId} placement="place" />
          {entity.coords && (
            <div className="walk-actions">
              <Link className="walk-button" href={`/plan?start=${entity.aliasOf ?? entity.sourceId}`}>
                <Route size={17} />
                {startHere[locale]}
              </Link>
              <Link className="walk-text-link" href={`/map?place=${entity.aliasOf ?? entity.sourceId}`}>
                <Map size={17} />
                {t("walk.check")}
              </Link>
              <Directions place={entity} locale={locale} />
              {(entity.aliasOf ?? entity.sourceId).startsWith("L") && <SeenButton id={entity.aliasOf ?? entity.sourceId} locale={locale}/> }
            </div>
          )}
          {entity.image && spot && (
            <details className="mt-5 border-t border-navy-900/15 pt-2">
              <summary className="cursor-pointer py-3 font-semibold">{t("walk.practical")}</summary>
              <div className="practical-panel">{practicalInfo}</div>
            </details>
          )}
        </section>
        {entity.image && museumImages[entity.sourceId] ? (
          <MuseumPhoto id={entity.sourceId} exterior={entity.image} name={entity.name} />
        ) : entity.image ? (
          <div className="detail-photo">
            <Image
              src={entity.image}
              alt={entity.name}
              fill
              preload
              sizes="(min-width: 860px) 44vw, 95vw"
              className="object-cover"
            />
            {archivalImages.has(entity.sourceId) && <span className="archive-label">{t("walk.archive")}</span>}
          </div>
        ) : (
          <aside className="practical-panel">
            <h2>{t("walk.practical")}</h2>
            {practicalInfo}
          </aside>
        )}
      </div>
      <section className="guide-band">
        <div>
          <h2>{t("nav.cityGuide")}</h2>
          {isLocationVideoPublished(entity.aliasOf ?? entity.sourceId) ? (
            <FilmLibraryLink id={entity.aliasOf ?? entity.sourceId} />
          ) : (
            <p>{t(entity.videoPlanned ? "walk.videoNote" : "walk.routesIntro")}</p>
          )}
        </div>
        <EntityMemberPanel
          id={entity.sourceId}
          name={entity.name}
          canAdd={!!entity.coords}
          href={entity.premiumHref}
        />
      </section>
      {nearby.length > 0 && (
        <section className="related-stops">
          <h2>{t("entityPage.nearby")}</h2>
          <div className="route-grid">
            {nearby.map((item) => (
              <Link key={item.key} href={publicEntityPath(item)}>
                <h3>
                  {item.name}
                  <ArrowUpRight size={20} />
                </h3>
                <p>{item.intro[locale]}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
