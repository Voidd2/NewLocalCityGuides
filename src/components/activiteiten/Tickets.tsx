import Image from "next/image";
import { ArrowUpRight, ArrowRight, Ticket, Landmark, Ship, Leaf, Footprints, Tickets, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import { archivalImages } from "@/data/archival-images";
import { ticketFor, recommendations, type Placement, type TicketOffer } from "@/data/affiliate-offers";
import styles from "./Tickets.module.css";

const icons = { water: Ship, duo: Tickets, tour: Footprints, museum: Landmark, garden: Leaf };
function useTitle(offer: TicketOffer) {
  const t = useTranslations("tickets");
  if (offer.id === "L041") return t("boat");
  if (offer.id === "b13768") return t("bundleGarden");
  if (offer.id === "b263387") return t("bundleMuseum");
  return offer.title;
}

function Book({ offer }: { offer: TicketOffer }) {
  const t = useTranslations("tickets");
  const label =
    offer.kind === "water" || offer.kind === "duo"
      ? "check"
      : offer.kind === "tour"
        ? ["L006", "L005", "L030"].includes(offer.id)
          ? "diary"
          : "tourLink"
        : "cta";
  const lang = offer.directLanguage ? " (" + offer.directLanguage + ")" : "";
  return (
    <div className={styles.actions}>
      {offer.sponsored && <p className={styles.ad}>{t("disclose")}</p>}
      <a
        data-product={offer.id}
        href={offer.href}
        target="_blank"
        rel={offer.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
        className={styles.book}
      >
        <span>
          {t(label)}
          {!offer.direct && lang}
          <small>{offer.provider}</small>
        </span>
        <ArrowUpRight size={20} />
      </a>
      {offer.direct && (
        <a href={offer.direct} className={styles.direct} target="_blank" rel="noopener noreferrer">
          {t("direct", { place: offer.title })}
          {lang} <ArrowUpRight size={15} />
        </a>
      )}
    </div>
  );
}

export function TicketCard({ offer, eager = false }: { offer: TicketOffer; eager?: boolean }) {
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
        <h3>{title}</h3>
        <p>{t("tickets.desc." + offer.id)}</p>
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

export function TicketPanel({ id, placement }: { id: string; placement: Placement }) {
  const locale = useLocale() as Locale;
  const offer = ticketFor(id, locale, placement);
  return offer ? <OfferPanel offer={offer} /> : null;
}
function OfferPanel({ offer }: { offer: TicketOffer }) {
  const locale = useLocale() as Locale;
  const bundleId = offer.id === "L010" ? "b13768" : offer.id === "L027" ? "b263387" : null;
  const t = useTranslations("tickets");
  const title = useTitle(offer);
  return (
    <aside className={styles.panel}>
      <div className={styles.kicker}>
        <Ticket size={17} />
        {t("separate")}
      </div>
      <h3>{offer.kind === "water" || offer.kind === "tour" ? title : t("heading")}</h3>
      <p>{t("desc." + offer.id)}</p>
      <Book offer={offer} />
      {bundleId && ticketFor(bundleId, locale, "tickets") && (
        <Link className={styles.info} href={"/activiteiten?type=duo#" + bundleId}>
          <Ship size={17} />
          {t("more")}
          <ArrowRight size={16} />
        </Link>
      )}
    </aside>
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
export function TicketLink({ id }: { id?: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets");
  const ticket = id ? ticketFor(id, locale, "map") : null;
  if (id && !ticket) return null;
  return (
    <Link href={ticket ? "/activiteiten#" + ticket.id : "/activiteiten"} className="walk-text-link">
      <Ticket size={17} />
      {t("nav")}
      <ArrowRight size={16} />
    </Link>
  );
}
