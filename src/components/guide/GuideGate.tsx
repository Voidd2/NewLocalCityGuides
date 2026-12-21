"use client";

import Image from "next/image";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { MemberLink as Link } from "./MemberNavigation";
import { useAuth } from "@/lib/auth-context";
import styles from "./GuideGate.module.css";

export function GuideGate({ start, compact = false }: { start?: string; compact?: boolean }) {
  const t = useTranslations();
  const { isLoggedIn } = useAuth();
  const path = usePathname();
  const next = path + (start ? "?start=" + start : "");
  const Heading = compact ? "h2" : "h1";

  return (
    <section className={compact ? styles.inline : "walk-wrap " + styles.gate} data-guide-gate="">
      {!compact && (
        <div className={styles.banner}>
          <Image src="/images/leiden/koornbrug.webp" priority fill sizes="(max-width:760px) 90vw, 40vw" alt="" />
        </div>
      )}
      <div className={styles.copy}>
        <div className={styles.label}><LockKeyhole size={16} />{t("nav.cityGuide")}</div>
        <Heading>{t("guideGate.title")}</Heading>
        <p>{t("guideGate.description")}</p>
        <div className={styles.actions}>
          <Link className="walk-button" href="/trial">
            {t("guideGate.trial")}<ArrowRight size={18} />
          </Link>
          {!isLoggedIn && (
            <Link href={"/login?next=" + encodeURIComponent(next)} className="walk-text-link">
              {t("guideGate.login")}
            </Link>
          )}
        </div>
        <div className={styles.note}>
          {t("guideGate.sales")}{" "}
          <Link href="/pricing">{t("walk.unlock")}</Link>
        </div>
      </div>
    </section>
  );
}
