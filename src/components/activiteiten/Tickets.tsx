import { ArrowUpRight, ArrowRight, Ticket, Ship } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { ticketFor, type Placement, type TicketOffer } from "@/data/affiliate-offers";
import styles from "./Tickets.module.css";
import { TicketRates } from "./TicketRates";
import { Availability } from "./Availability";
import { BookingLink } from "./BookingLink";
import { PartnerTicket } from "./PartnerTicket";
import { JourneyPlanner } from "./JourneyPlanner";

export function useTitle(offer: TicketOffer) {
  const t = useTranslations("tickets");
  if (offer.id === "L041") return t("boat");
  if (offer.id === "b13768") return t("bundleGarden");
  if (offer.id === "b263387") return t("bundleMuseum");
  return offer.title;
}

export function Book({ offer, placeHref }: { offer: TicketOffer; placeHref?: string }) {
  const t = useTranslations("tickets");
  const title = useTitle(offer);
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
      <BookingLink
        place={offer.place}
        data-product={offer.id}
        href={offer.href}
        target="_blank"
        rel={offer.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
        className={styles.book}
      >
        {offer.provider === "GetYourGuide" ? (
          <span>{t("partnerCta")}</span>
        ) : (
          <span>
            {t(label)}{lang}
            <small>{offer.provider}</small>
          </span>
        )}
        <ArrowUpRight size={20} aria-hidden />
      </BookingLink>
      {offer.sponsored && <Availability offer={offer} title={title} />}
      {offer.kind !== "duo" && (
        <div className={styles.secondaryActions}>
          <JourneyPlanner id={offer.place} secondary />
          {placeHref && <Link className={styles.info} href={placeHref}>
            {t("toPlace")} <ArrowRight size={15} aria-hidden />
          </Link>}
        </div>
      )}
    </div>
  );
}

export function TicketPanel({ id, placement }: { id: string; placement: Placement }) {
  const locale = useLocale() as Locale;
  const offer = ticketFor(id, locale, placement);
  return offer ? <OfferPanel offer={offer} placement={placement} /> : null;
}
function OfferPanel({ offer, placement }: { offer: TicketOffer; placement: Placement }) {
  const locale = useLocale() as Locale;
  const bundleId = offer.id === "L010" ? "b13768" : offer.id === "L027" ? "b263387" : null;
  const t = useTranslations("tickets");
  const title = useTitle(offer);
  const Heading = placement === "place" ? "h2" : "h3";
  return (
    <aside id={placement === "place" ? "tickets" : undefined} className={styles.panel}>
      <div className={styles.kicker}>
        <Ticket size={17} />
        {t("separate")}
      </div>
      <Heading>{offer.id === "L010" ? t("hortus.title") : placement === "place" || offer.kind === "water" || offer.kind === "tour" ? title : t("heading")}</Heading>
      <p>{t("desc." + offer.id)}</p>
      <TicketRates offer={offer} full />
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

export function TicketLink({ id }: { id?: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets");
  const ticket = id ? ticketFor(id, locale, "map") : null;
  if (id && !ticket) return null;
  if (ticket?.provider === "GetYourGuide") return <PartnerTicket offer={ticket} context="map" />;
  return (
    <Link href={ticket ? "/activiteiten#" + ticket.id : "/activiteiten"} className={ticket ? styles.inlineTicket : "walk-text-link"}>
      <Ticket size={17} aria-hidden />
      {t(ticket ? "cta" : "nav")}
      <ArrowRight size={16} />
    </Link>
  );
}
