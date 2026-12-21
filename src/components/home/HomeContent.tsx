import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { TicketShelf } from "@/components/activiteiten/TicketShelf";
import { useLocale, useTranslations } from "next-intl";
import { filmCopy } from "@/components/location/film-copy";
import { isLocationVideoPublished } from "@/data/video-status";
import { asLocale } from "@/lib/seo";
import { ArrowUpRight, Plus } from "lucide-react";
import { HowItWorks } from "./HowItWorks";
import { Link } from "@/i18n/navigation";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import { PlaceCard } from "@/components/ontdek/PlaceCard";
import { RouteCards } from "@/components/routes/RouteCards";
import { featuredPlaces, placePreview } from "@/lib/place-previews";

export function HomeContent() {
  const t = useTranslations();
  const locale = asLocale(useLocale());
  const films = filmCopy[locale];
  const featured = featuredPlaces.map((id) => publicEntities.find((e) => e.sourceId === id)!);
  return (
    <div className="walk-wrap landing">
      <section>
        <div className="walk-section-head">
          <h2>{{ nl: "Drie plekken in Leiden", en: "Three places to visit in Leiden", de: "Drei Sehenswürdigkeiten in Leiden" }[locale]}</h2>
          <Link href="/leiden/places" className="walk-text-link">{t("walk.showAll")} <ArrowUpRight size={19} /></Link>
        </div>
        <div className="walk-cards feature-cards">
          {featured.map((place) => (
              <PlaceCard
                key={place.key}
                id={place.sourceId}
                name={place.name}
                href={placePreview(place.sourceId) === "highlight" ? "/sample" : publicEntityPath(place)}
                label={t(placePreview(place.sourceId) === "highlight" ? "walk.free" : "tickets.nav")}
                image={place.image}
              />
          ))}
        </div>
      </section>
      <HowItWorks />
      <section>
        <div className="walk-section-head">
          <h2>{t("guideGate.routesTitle")}</h2>
          <Link href="/routes" className="walk-text-link">
            {t("walk.showAll")}
            <ArrowUpRight size={19} />
          </Link>
        </div>
        <RouteCards />
      </section>
      <TicketShelf context="home" />
      <NewsletterSignup variant="wide" source="home" />
      <section className="walk-faq">
        <h2>{t("home.faqTitle")}</h2>
        <div>
          {[1, 2, 3, 4].map((n) => (
            <details key={n}>
              <summary>
                {t(`home.faq${n}Q`)}
                <Plus size={20} />
              </summary>
              {n === 2 && isLocationVideoPublished("WELCOME") ? (
                <p>{films.note} <Link href="/trial" className="font-semibold underline">{t("guideGate.trial")}</Link></p>
              ) : <p>{t(`home.faq${n}A`)}</p>}
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
