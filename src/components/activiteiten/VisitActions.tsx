import { ArrowRight, Ticket } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { visitLabel } from "@/lib/place-previews";
import { JourneyPlanner } from "./JourneyPlanner";
import styles from "./Tickets.module.css";

type Props = { id: string; name: string; href: string; locale: Locale };

export function VisitActions({ id, name, href, locale }: Props) {
  return (
    <div className={styles.visitActions}>
      <JourneyPlanner id={id} secondary />
      <VisitButton name={name} href={href} locale={locale} />
    </div>
  );
}

export function VisitButton({ name, href, locale }: Omit<Props, "id">) {
  return (
    <Link href={href + "#tickets"} className={styles.visitButton}>
      <Ticket size={19} aria-hidden />
      <span>{visitLabel[locale]}<span className="sr-only"> {name}</span></span>
      <ArrowRight size={18} aria-hidden />
    </Link>
  );
}
