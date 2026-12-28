import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { TicketOffer } from "../../data/affiliate-offers";
import { entrances } from "../../lib/visit-journey";
import { BookingLink } from "./BookingLink";
import styles from "./Tickets.module.css";
import compact from "./PartnerTicket.module.css";

type Props = { offer: TicketOffer; context?: "card" | "map" | "photo" };

/** At a map pin, distinguish the optional cruise from the free public square. */
export function PartnerTicket({ offer, context = "card" }: Props) {
  const t = useTranslations("tickets");
  const cruise = offer.kind === "water";
  const boarding = cruise && entrances[offer.place]?.address;
  return (
    <div className={`${compact.offer} ${compact[context]}`}>
      {cruise && context !== "card" && (
        <strong>{t("boat")}{boarding && " · " + boarding}</strong>
      )}
      {offer.sponsored && <span>{t("disclose")}</span>}
      <BookingLink
        place={offer.place}
        data-product={offer.id}
        href={offer.href}
        target="_blank"
        rel={offer.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
        className={styles.visitButton}
      >
        <span>{t("partnerCta")}<span className="sr-only"> · {cruise ? t("boat") : offer.title}</span></span>
        <ArrowUpRight size={18} aria-hidden />
      </BookingLink>
    </div>
  );
}
