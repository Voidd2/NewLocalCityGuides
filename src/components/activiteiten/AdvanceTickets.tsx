"use client";

import { ArrowUpRight, Ticket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { advanceOffers, type TicketOffer } from "../../data/affiliate-offers";
import { BookingLink } from "./BookingLink";
import styles from "./Tickets.module.css";

function AdvanceLink({ offer }: { offer: TicketOffer }) {
  const t = useTranslations("tickets");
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
          {offer.kind === "water" ? t("boat") : offer.title}
          <small>{action}{offer.directLanguage && " (" + offer.directLanguage + ")"}</small>
        </span>
        <ArrowUpRight size={19} aria-hidden />
      </BookingLink>
    </div>
  );
}

type Props = {
  ids: readonly string[];
  visited?: readonly string[];
  priority?: string;
};

/** Recompute from the current stops. Booking is optional and never marks a stop as visited. */
export function AdvanceTickets({ ids, visited, priority }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets");
  // Keep the selected stop visible above the fold, without changing the walking order.
  const ordered = priority && ids.includes(priority) ? [priority, ...ids.filter(id => id !== priority)] : ids;
  const offers = advanceOffers(ordered, locale, visited);
  if (!offers.length) return null;
  const heading = t(offers.every(offer => offer.kind === "tour") ? "advanceVisit" : "advance");
  const show = (offer: TicketOffer) => <AdvanceLink key={offer.place} offer={offer} />;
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
