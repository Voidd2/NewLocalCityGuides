import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { TicketOffer } from "@/data/affiliate-offers";
import { admissionFor, ticketPrice } from "@/data/ticket-rates";
import type { Locale } from "@/i18n/config";
import styles from "./Tickets.module.css";

export function TicketRates({ offer, full = false }: { offer: TicketOffer; full?: boolean }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets.hortus");
  const rates = useTranslations("tickets.rates");
  const prices = admissionFor(offer);
  if (!prices) return null;
  const garden = offer.id === "L010";
  return (
    <>
      {garden && full && <p>{t("included")}</p>}
      <div className={styles.tariffs}>
        <dl>
          {Object.entries(prices).map(([key, cents]) => (
            <div key={key}>
              <dt>{rates(key)}</dt>
              <dd>{cents === 0 ? rates("free") : ticketPrice(locale, cents)}</dd>
            </div>
          ))}
        </dl>
        {offer.product === "t856364" && <p>{rates("boatNote")}</p>}
        {offer.product === "t390018" && <p>{rates("lakeNote")}</p>}
        {garden && (
          <details>
            <summary>{t("details")}<ChevronDown size={17} aria-hidden /></summary>
            <div className={styles.visit}>
              <strong>Rapenburg 73 · Leiden</strong>
              <dl>
                <div><dt>{t("summer")}</dt><dd>09:00–18:00</dd></div>
                <div><dt>{t("winter")}</dt><dd>10:00–17:00</dd></div>
              </dl>
              <p>{t("closed")}</p>
              <p>{t("extra")}</p>
              {full && <p>{t("more")}</p>}
            </div>
          </details>
        )}
      </div>
    </>
  );
}
