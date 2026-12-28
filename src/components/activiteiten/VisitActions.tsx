import { ArrowRight, Ticket } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { visitLabel } from "@/lib/place-previews";
import { ticketFor } from "../../data/affiliate-offers";
import { JourneyPlanner } from "./JourneyPlanner";
import { PartnerTicket } from "./PartnerTicket";
import styles from "./Tickets.module.css";

type Props = { id: string; name: string; href: string; locale: Locale; placement: "discover" | "blog" };

export function VisitActions(props: Props) {
  return (
    <div className={styles.visitActions}>
      <JourneyPlanner id={props.id} secondary />
      <VisitButton {...props} />
    </div>
  );
}

export function VisitButton({ id, name, href, locale, placement }: Props) {
  const offer = ticketFor(id, locale, placement);
  if (offer?.provider === "GetYourGuide") return <PartnerTicket offer={offer} />;
  return (
    <Link href={href + "#tickets"} className={styles.visitButton}>
      <Ticket size={19} aria-hidden />
      <span>{visitLabel[locale]}<span className="sr-only"> {name}</span></span>
      <ArrowRight size={18} aria-hidden />
    </Link>
  );
}
