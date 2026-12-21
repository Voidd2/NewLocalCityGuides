import { ArrowRight, Footprints } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { MemberLink as Link } from "../guide/MemberNavigation";
import type { Locale } from "@/i18n/config";
import { plannerCopy } from "../planner/copy";
import { accountCopy } from "../account/copy";
import styles from "../account/Account.module.css";

export function WalkPreview({ home = false }: { home?: boolean }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const copy = accountCopy[locale];
  return (
    <section className={styles.preview}>
      <div>
        <span><Footprints size={18} aria-hidden /> {copy.full}</span>
        <h2>{plannerCopy[locale].title}</h2>
        <p>{copy.preview}</p>
        <Link className="walk-text-link" href={home ? "/leiden" : "/pricing"}>{home ? { nl: "Ontdek de stadswandeling", en: "Explore the Leiden walk", de: "Den Stadtrundgang entdecken" }[locale] : t("dashboard.viewPackage")} <ArrowRight size={17} aria-hidden /></Link>
      </div>
      <div className={styles.previewImage}>
        <Image src="/images/leiden/gracht.jpg" alt="" fill sizes="(min-width: 760px) 40vw, 95vw" />
      </div>
    </section>
  );
}
