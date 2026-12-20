import { useTranslations } from "next-intl";
import { ArrowLeft, Mail } from "lucide-react";
import { Link } from "@/i18n/navigation";
import styles from "./Tickets.module.css";

export function HulpPage() {
  const t = useTranslations("tickets");
  return (
    <div className={"walk-wrap guide-page " + styles.help}>
      <Link href="/activiteiten" className="walk-text-link">
        <ArrowLeft size={17} />
        {t("all")}
      </Link>
      <h1>{t("help")}</h1>
      {[1, 2, 3, 4].map((n) => (
        <section key={n}>
          <h2>{t("q" + n)}</h2>
          <p>{t("a" + n)}</p>
        </section>
      ))}
      <a className="walk-text-link" href="mailto:info@citywalkstories.com">
        <Mail size={18} />
        {t("contact")}
      </a>
    </div>
  );
}
