import { ArrowUpRight, ArrowRight, Ticket, Ship } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { ticketFor, type Placement, type TicketOffer } from "@/data/affiliate-offers";
import styles from "./Tickets.module.css";
import { TicketRates } from "./TicketRates";
import { hortusAdmission, ticketPrice } from "@/data/ticket-rates";

export function useTitle(offer: TicketOffer) {
  const t = useTranslations("tickets");
  if (offer.id === "L041") return t("boat");
  if (offer.id === "b13768") return t("bundleGarden");
  if (offer.id === "b263387") return t("bundleMuseum");
  return offer.title;
}

export function Book({ offer }: { offer: TicketOffer }) {
  const t = useTranslations("tickets");
  const locale = useLocale() as Locale;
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
          <small>
            {offer.provider}
            {offer.product === "t416619" && " · " + t("hortus.partner", { price: ticketPrice(locale, hortusAdmission.getYourGuideFrom) })}
          </small>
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
      <h3>{offer.id === "L010" ? t("hortus.title") : offer.kind === "water" || offer.kind === "tour" ? title : t("heading")}</h3>
      <p>{t("desc." + offer.id)}</p>
      <TicketRates id={offer.id} full />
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
  return (
    <Link href={ticket ? "/activiteiten#" + ticket.id : "/activiteiten"} className="walk-text-link">
      <Ticket size={17} />
      {t("nav")}
      <ArrowRight size={16} />
    </Link>
  );
}
