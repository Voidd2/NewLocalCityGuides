import { museumImages, museumIntro } from "@/data/museum-intro";
import { VisitActions } from "../activiteiten/VisitActions";
import { MuseumPhoto } from "@/components/ontdek/MuseumPhoto";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { JsonLd } from "@/components/seo/JsonLd";
import { TicketPanel } from "@/components/activiteiten/Tickets";
import { StoryPreview } from "@/components/location/StoryPreview";
import { publishedVideos } from "@/data/published-videos";
import { publicStoryPreviews } from "@/data/public-story-previews";
import styles from "../location/StoryPreview.module.css";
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
import { getBlogPost } from "@/data/seo-content";
import { visitSearch } from "@/data/visit-search";

function NextVisit({ id, locale }: { id: string; locale: Locale }) {
  const listing = visitSearch[id];
  if (!listing) return null;
  const pair = publicEntities.find(e => e.sourceId === listing.pair && !e.aliasOf && !e.seasonal);
  const article = getBlogPost(listing.article);
  const heading = { nl: "Combineer je bezoek", en: "Plan your next stop", de: "Plane deinen nächsten Stopp" };
  const gardenTickets = { nl: "Entreetickets voor de Hortus", en: "Botanical garden admission", de: "Eintrittskarten für den Hortus" };
  return (
    <nav aria-label={heading[locale]} className="mt-8 border-t border-navy-800/15 pt-5">
      <h2 className="font-display text-2xl">{heading[locale]}</h2>
      <div className="mt-3 grid gap-x-8 md:grid-cols-2">
        {pair && placePreview(pair.sourceId) && (
          <Link className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold hover:underline"
            href={publicEntityPath(pair) + (id === "L032" ? "#tickets" : "")}>
            {id === "L032" ? gardenTickets[locale] : previewName(pair.sourceId, pair.name, locale)}
            <ArrowRight size={17} aria-hidden />
          </Link>
        )}
        {article && <Link className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold hover:underline"
          href={"/blog/" + article.slug}>
          {article.title[locale]} <ArrowRight size={17} aria-hidden />
        </Link>}
      </div>
    </nav>
  );
}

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
  const excerpt = index >= 0 ? t("sample." + id + ".story") : publicStoryPreviews[id]?.[locale];
  const seconds = publishedVideos[id]?.durationSeconds;
  const title = <div className={styles.heading}>
    <div className="walk-label">{t("entityPage.sections." + entity.section)}</div>
    <h1 className="story-heading">{id === "L029" ? "Naturalis" : name}</h1>
  </div>;
  const photo = entity.image && (museumImages[id] ? (
    <MuseumPhoto id={id} exterior={entity.image} name={name} />
  ) : (
    <div className="detail-photo">
      <Image src={entity.image} alt={entity.name} fill preload sizes="(min-width:860px) 44vw, 95vw" className="object-cover" />
      {archivalImages.has(id) && <span className="archive-label">{t("walk.archive")}</span>}
    </div>
  ));
  const ticket = offer && <>
    {offer.sponsored && <p className="mb-4 text-base text-navy-900">{t("tickets.independent")}</p>}
    <TicketPanel id={id} placement="place" />
  </>;
  return (
    <div className={`walk-wrap detail-preview ${!offer ? styles.single : ""}`}>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name, inLanguage: locale, url: localizedUrl(locale, publicEntityPath(entity)),
        description: visitSearch[id]?.[locale].description ?? tip, image: entity.image ? SITE_URL + entity.image : undefined,
        about: id === "L041" ? { "@type": "TouristTrip", name } : { "@type": "Place", name },
      }} />
      <Breadcrumbs locale={locale} className="mb-5" items={[
        { label: "Leiden", href: "/leiden" },
        { label: t("entityPage.allPlaces"), href: "/leiden/places" },
        { label: name },
      ]} />
      {excerpt ? (
        <div className={`${styles.layout} ${offer ? styles.withTicket : ""}`}>
          <section className="min-w-0">
            {title}
            {!seconds && photo && <div className={styles.gallery}>{photo}</div>}
            <StoryPreview excerpt={excerpt} cover={entity.image} seconds={seconds} />
            <div className={styles.extra}>
              {offer && <a className={`walk-text-link ${styles.ticketJump}`} href="#tickets">
                {t("tickets.heading")} <ArrowRight size={16} aria-hidden />
              </a>}
              {publishedVideos.WELCOME && <Link href="/trial" className="walk-text-link">{t("guideGate.trial")}</Link>}
              {index >= 0 && <Link href={sampleLink(index, true) + "#question"} className="walk-text-link">
                {t("storyPreview.quiz")} <ArrowRight size={16} aria-hidden />
              </Link>}
            </div>
            {id === "L032" ? (
              <section className={styles.practical}>
                <h2 className="mb-2 font-display text-2xl text-navy-800">
                  {{ nl: "Welk kaartje heb je nodig?", en: "Which ticket do you need?", de: "Welches Ticket brauchst du?" }[locale]}
                </h2>
                <p>{tip}</p>
                {seconds && museumImages[id] && <div className={styles.gallery}>{photo}</div>}
              </section>
            ) : tip && <details className={styles.practical}>
              <summary>{t("storyPreview.tip")}</summary>
              {tip}
              {seconds && museumImages[id] && <div className={styles.gallery}>{photo}</div>}
            </details>}
          </section>
          {ticket && <div className="min-w-0">{ticket}</div>}
        </div>
      ) : (
        <div className="story-layout">
          <section>
            {title}
            {tip && <p className="my-4 max-w-prose text-base leading-7 text-slate-700">{tip}</p>}
            {ticket}
            <div className="walk-actions">
              {publishedVideos.WELCOME ? (
                <Link href="/trial" className="walk-button">{t("guideGate.trial")} <ArrowRight size={18} /></Link>
              ) : (
                <Link href={sampleLink(0, true)} className="walk-text-link">{t("pricing.readSample")}</Link>
              )}
            </div>
          </section>
          {photo}
        </div>
      )}
      <NextVisit id={id} locale={locale} />
      {!excerpt && <More locale={locale} />}
    </div>
  );
}
