import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { hortusAdmission, otherAdmission, ticketPrice } from "@/data/ticket-rates";
import type { Locale } from "@/i18n/config";
import styles from "./Tickets.module.css";

const standard = ["online", "children", "pass"] as const;
const additional = ["desk", "little", "students", "leiden", "staff", "friends", "vip"] as const;

export function TicketRates({ id, full = false }: { id: string; full?: boolean }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets.hortus");
  const rates = useTranslations("tickets.rates");
  const price = (cents: number) => cents === 0 ? t("free") : ticketPrice(locale, cents);
  if (id === "L041" || id === "L024") {
    return (
      <div className={styles.tariffs}>
        <dl>
          {Object.entries(otherAdmission[id]).map(([key, cents]) => (
            <div key={key}><dt>{rates(key)}</dt><dd>{price(cents)}</dd></div>
          ))}
        </dl>
      </div>
    );
  }
  if (id === "L032") {
    return (
      <div className={styles.tariffs}>
        <dl><div><dt>{t("obs")}</dt><dd>{price(hortusAdmission.observatory)}</dd></div></dl>
        <p>{t("obsFree")}</p>
      </div>
    );
  }
  if (id !== "L010") return null;

  function priceRow(key: typeof standard[number] | typeof additional[number]) {
    return (
      <div key={key}>
        <dt>{t(key)}</dt>
        <dd>{price(hortusAdmission[key])}</dd>
      </div>
    );
  }

  return (
    <>
      {full && <p>{t("more")}</p>}
      {full && <p>{t("included")}</p>}
      <div className={styles.tariffs}>
        <dl>{standard.map(priceRow)}</dl>
        <details>
          <summary>{t("details")}<ChevronDown size={17} aria-hidden /></summary>
          <div className={styles.visit}>
            <dl>{additional.map(priceRow)}</dl>
            <strong>{t("time")} · Rapenburg 73</strong>
            <dl>
              <div><dt>{t("summer")}</dt><dd>09:00–18:00</dd></div>
              <div><dt>{t("winter")}</dt><dd>10:00–17:00</dd></div>
            </dl>
            <p>{t("closed")}</p>
            <p>{t("extra")}</p>
            <a href="https://hortusleiden.nl/bezoek-info" target="_blank" rel="noopener noreferrer">
              {t("source")}{locale !== "nl" && " (NL)"} <ArrowUpRight size={14} aria-hidden />
            </a>
          </div>
        </details>
      </div>
    </>
  );
}
