import Image from "next/image";
import { TicketShelf } from "@/components/activiteiten/TicketShelf";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, ArrowUpRight, Bike, Clock, Footprints, MapPin, Route } from "lucide-react";
import { MemberLink as Link, MemberTrail } from "../guide/MemberNavigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { BeforeDeparture } from "./BeforeDeparture";
import { ProtectedGuide } from "@/components/guide/ProtectedGuide";
import { GuideGate } from "@/components/guide/GuideGate";
import { PremiumRouteExperience } from "./PremiumRouteExperience";
import { localizedUrl, SITE_URL } from "@/lib/seo";
import type { Locale } from "@/i18n/config";
import type { PublicRoutePreviewData } from "@/data/public-route-seo";
import { publicEntities, publicEntityPath } from "@/data/public-entities";

export function PublicRoutePreview({ route, locale }: { route: PublicRoutePreviewData; locale: Locale }) {
  const t = useTranslations();
  const copy = route.copy[locale];
  const Mode = route.type === "walking" ? Footprints : Bike;
  const distance = locale === "en" ? route.distance.replace(",", ".") : route.distance;
  return (
    <div className="walk-wrap detail-preview">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: copy.title,
          description: copy.metaDescription,
          url: localizedUrl(locale, `/routes/${route.slug}`),
          image: SITE_URL + route.image,
          touristType: route.type === "walking" ? "Walking tour" : "Cycling tour",
          provider: { "@type": "Organization", name: "CityWalkStories" },
          inLanguage: locale,
        }}
      />
      <MemberTrail route>
        <Link href="/routes" className="walk-text-link">
          <ArrowLeft size={18} />
          {t("nav.routes")}
        </Link>
      </MemberTrail>
      <div className="story-layout">
        <div>
          <div className="walk-label">
            <Mode size={18} />
            {t("routePreview." + route.type)}
          </div>
          <h1 className="story-heading">{copy.title}</h1>
          <div className="tour-meta">
            <Route size={17} />
            {distance}
            <Clock size={17} />
            {route.duration[locale]}
            <MapPin size={17} />
            {route.approximateStops} {t("map.stops")}
          </div>
          <p className="story-intro">{copy.intro}</p>
          <p>{copy.whyChoose}</p>
          <Link href={route.visitorTip.href} className="walk-text-link">
            {route.visitorTip.label[locale]} <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
        <div className="detail-photo">
          <Image
            src={route.image}
            fill
            preload
            sizes="(min-width: 860px) 43vw, 95vw"
            alt=""
            className="object-cover"
          />
        </div>
      </div>
      <ProtectedGuide fallback={<GuideGate compact />}>
        <BeforeDeparture route={route} locale={locale} />
        <PremiumRouteExperience slug={route.slug} />
        <section className="related-stops">
          <h2>{t("routePreview.highlights")}</h2>
          <div className="route-grid">
            {copy.highlights.map((stop) => {
              const entity = publicEntities.find((e) => e.slug === stop.entitySlug);
              const content = (
                <>
                  <h3>
                    {stop.name}
                    {entity && <ArrowUpRight size={20} />}
                  </h3>
                  <p>{stop.summary}</p>
                </>
              );
              return entity ? (
                <Link key={stop.name} href={publicEntityPath(entity)}>
                  {content}
                </Link>
              ) : (
                <div key={stop.name}>{content}</div>
              );
            })}
          </div>
        </section>
      </ProtectedGuide>
      <TicketShelf context={route.slug} />
    </div>
  );
}
