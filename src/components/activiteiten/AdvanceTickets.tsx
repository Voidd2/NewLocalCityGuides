"use client";

import { ArrowUpRight, Ticket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { advanceOffers, type Placement, type TicketOffer } from "../../data/affiliate-offers";
import { Availability } from "./Availability";
import { BookingLink } from "./BookingLink";
import styles from "./Tickets.module.css";

function AdvanceLink({ offer, calendar }: { offer: TicketOffer; calendar: boolean }) {
  const t = useTranslations("tickets");
  const title = offer.place === "L041" ? t("boat") : offer.title;
  const action = offer.provider === "GetYourGuide" ? t("partnerCta")
    : offer.id === "L044" ? t("reserveFree")
    : offer.id === "L029" ? t("chooseSlot")
    : offer.kind === "tour" ? t("diary")
    : t("cta");
  return (
    <div className={styles.advanceItem}>
      {offer.id === "L032" && <p>{t("observatoryEntry")}</p>}
      {offer.sponsored && <p>{t("disclose")}</p>}
      <BookingLink
        place={offer.place}
        data-product={offer.id}
        href={offer.href}
        target="_blank"
        rel={offer.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
        className={styles.book}
      >
        <span>
          {title}
          <small>{action}{offer.directLanguage && " (" + offer.directLanguage + ")"}</small>
        </span>
        <ArrowUpRight size={19} aria-hidden />
      </BookingLink>
      {calendar && offer.sponsored && <Availability offer={offer} title={title} />}
    </div>
  );
}

type Props = {
  ids: readonly string[];
  visited?: readonly string[];
  priority?: string;
  placement?: Placement;
  calendar?: boolean;
  suggestions?: boolean;
};

/** Recompute from the current stops. Booking is optional and never marks a stop as visited. */
export function AdvanceTickets({ ids, visited, priority, placement = "planner", calendar = true, suggestions = false }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets");
  // Keep the selected stop visible above the fold, without changing the walking order.
  const ordered = priority && ids.includes(priority) ? [priority, ...ids.filter(id => id !== priority)] : ids;
  const offers = advanceOffers(ordered, locale, visited, placement);
  if (!offers.length) return null;
  const heading = t(suggestions ? "dayExtras" : offers.every(offer => offer.kind === "tour") ? "advanceVisit" : "advance");
  const show = (offer: TicketOffer) => <AdvanceLink key={offer.place} offer={offer} calendar={calendar} />;
  return (
    <aside className={styles.advance} aria-label={heading} data-advance-tickets="">
      <div className={styles.advanceTitle}>
        <Ticket size={19} aria-hidden />
        <strong>{heading}</strong>
      </div>
      <div className={styles.advanceNote}>{t("separate")}</div>
      <div className={styles.advanceGrid}>{offers.slice(0, 2).map(show)}</div>
      {offers.length > 2 && (
        <details>
          <summary>{t("moreStops", { count: offers.length - 2 })}</summary>
          <div className={styles.advanceGrid}>{offers.slice(2).map(show)}</div>
        </details>
      )}
    </aside>
  );
}
