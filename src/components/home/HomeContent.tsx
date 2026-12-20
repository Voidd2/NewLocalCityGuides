import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { TicketShelf } from "@/components/activiteiten/TicketShelf";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Plus } from "lucide-react";
import { HowItWorks } from "./HowItWorks";
import { Link } from "@/i18n/navigation";
import { publicEntities } from "@/data/public-entities";
import { PlaceCard } from "@/components/ontdek/PlaceCard";
import { RouteCards } from "@/components/routes/RouteCards";
import { sampleLink, sampleWalk } from "@/lib/sample-walk";

export function HomeContent() {
  const t = useTranslations();
  const featured = sampleWalk.map(({ id }) => publicEntities.find((e) => e.sourceId === id)!);
  return (
    <div className="walk-wrap landing">
      <section>
        <div className="walk-section-head">
          <h2>{t("guideGate.freeTitle")}</h2>
          <Link href="/sample" className="walk-text-link">{t("sample.hero")} <ArrowUpRight size={19} /></Link>
        </div>
        <div className="walk-cards feature-cards">
          {featured.map((place, index) => (
              <PlaceCard
                key={place.key}
                id={place.sourceId}
                name={place.name}
                href={sampleLink(index)}
                label={t("walk.free")}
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
              <p>{t(`home.faq${n}A`)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
