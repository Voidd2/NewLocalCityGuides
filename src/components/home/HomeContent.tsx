import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { TicketShelf } from "@/components/activiteiten/Tickets";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Plus } from "lucide-react";
import { HowItWorks } from "./HowItWorks";
import { Link } from "@/i18n/navigation";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import { PlaceCard, AllPlacesLink } from "@/components/ontdek/PlaceCard";
import { RouteCards } from "@/components/routes/RouteCards";
import { sampleLink, sampleWalk } from "@/lib/sample-walk";

export function HomeContent() {
  const t = useTranslations();
  const featured = ["L001", "L003", "L016", "L019"].map((id) => publicEntities.find((e) => e.sourceId === id)!);
  return (
    <div className="walk-wrap landing">
      <section>
        <div className="walk-section-head">
          <h2>{t("walk.stories")}</h2>
          <AllPlacesLink />
        </div>
        <div className="walk-cards feature-cards">
          {featured.map((place) => {
            const index = sampleWalk.findIndex((s) => s.id === place.sourceId);
            return (
              <PlaceCard
                key={place.key}
                id={place.sourceId}
                name={place.name}
                href={index >= 0 ? sampleLink(index) : publicEntityPath(place)}
                label={
                  place.sourceId === "L001"
                    ? t("walk.free")
                    : place.sourceId === "L003"
                      ? t("compare.past") + " & " + t("compare.present")
                      : t("entityPage.sections." + place.section)
                }
                image={place.image}
              />
            );
          })}
        </div>
      </section>
      <HowItWorks />
      <section>
        <div className="walk-section-head">
          <h2>{t("walk.routes")}</h2>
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
              <p>{t(`home.faq${n}A`)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
