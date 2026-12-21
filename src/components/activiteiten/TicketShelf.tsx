import "server-only";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, Landmark, Ship, Leaf, Footprints, Tickets, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import { archivalImages } from "@/data/archival-images";
import { ticketFor, recommendations, type TicketOffer } from "@/data/affiliate-offers";
import styles from "./Tickets.module.css";

import { TicketRates } from "./TicketRates";
import { Book, useTitle } from "./Tickets";

const icons = { water: Ship, duo: Tickets, tour: Footprints, museum: Landmark, garden: Leaf };
export function TicketCard({ offer, eager = false, heading: Heading = "h3" }: { offer: TicketOffer; eager?: boolean; heading?: "h2" | "h3" }) {
  const t = useTranslations();
  const title = useTitle(offer);
  const place = publicEntities.find((e) => e.sourceId === offer.place);
  const photo = place?.image;
  const Icon = icons[offer.kind];
  const canal = publicEntities.find((e) => e.sourceId === "L040");
  const pair = offer.kind === "duo" && canal?.image;
  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        {photo ? (
          <div>
            <Image
              src={photo}
              alt=""
              fill
              loading={eager ? "eager" : "lazy"}
              sizes="(max-width:680px) 90vw, (max-width:980px) 46vw, 390px"
            />
          </div>
        ) : (
          <Icon size={52} />
        )}
        {pair && (
          <div>
            <Image src={pair} fill alt="" sizes="(max-width:680px) 46vw, 200px" />
          </div>
        )}
        <span>
          <Icon size={15} />
          {t("tickets." + offer.kind)}
          {archivalImages.has(offer.place) ? " · " + t("walk.archive") : ""}
        </span>
      </div>
      <div className={styles.body}>
        <Heading>{title}</Heading>
        <p>{t("tickets.desc." + offer.id)}</p>
        <TicketRates offer={offer} />
        <Book offer={offer} />
        {place && offer.kind !== "duo" && (
          <Link className={styles.info} href={publicEntityPath(place)}>
            <MapPin size={16} />
            {t("tickets.toPlace")}
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </article>
  );
}

export function TicketShelf({ context }: { context: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets");
  const home = context === "home";
  const ids = recommendations[context];
  if (!ids) return null;
  return (
    <section className={styles.shelf} data-tickets="shelf">
      <div className="walk-section-head">
        <h2>{t(home ? "choice" : "near")}</h2>
        <Link href="/activiteiten" className="walk-text-link">
          {t("all")}
          <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className={styles.grid}>
        {ids.map((id) => {
          const offer = ticketFor(id, locale, home ? "home" : "route");
          return offer && <TicketCard key={id} offer={offer} />;
        })}
      </div>
    </section>
  );
}
