"use client";

import Image from "next/image";
import { ArrowRight, LockKeyhole, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useAuth } from "@/lib/auth-context";
import { formatGuidePrice } from "@/lib/product";
import { MemberLink } from "../guide/MemberNavigation";
import { betaEnabled } from "../../lib/beta";
import { trialRegistration } from "../guide/trial-entry";
import styles from "./StoryPreview.module.css";

type Props = {
  excerpt: string;
  cover: string | null;
  seconds?: number;
};

// The cover is an ordinary public photo. No media element, protected poster,
// captions, transcript or full story is mounted behind the lock.
export function StoryPreview({ excerpt, cover, seconds }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const { isLoggedIn, hasGuide, sessionError } = useAuth();
  // Keep the locked public cover on first visit when the status check fails.
  if (hasGuide || (sessionError && isLoggedIn)) {
    return <div className={styles.excerpt}>{excerpt}</div>;
  }
  const price = formatGuidePrice(locale);
  const unlock = betaEnabled ? trialRegistration : "/pricing";
  return (
    <div className={styles.preview} data-story-preview="">
      {cover && seconds ? (
        <MemberLink className={styles.player} href={unlock} data-locked-film=""
          aria-label={t("storyPreview.film") + " · " + t(betaEnabled ? "beta.start" : "walk.unlock")}>
          <Image src={cover} fill preload alt="" sizes="(max-width: 760px) 94vw, 760px" className="object-cover" />
          <span className={styles.lock}><LockKeyhole size={23} aria-hidden /></span>
          <span className={styles.title}>{t("storyPreview.film")}</span>
          <span className={styles.action}>{t(betaEnabled ? "beta.start" : "walk.unlock")} <ArrowRight size={16} aria-hidden /></span>
          <span className={styles.timeline} aria-hidden="true">
            <Play size={15} fill="currentColor" />
            0:00 <span /> {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </span>
        </MemberLink>
      ) : null}
      <div className={styles.excerpt}>{excerpt}</div>
      <MemberLink href={unlock} className={styles.read} data-full-story="">
        <LockKeyhole size={17} aria-hidden />{t("entityPage.readFullStory")}<ArrowRight size={17} aria-hidden />
      </MemberLink>
      <div className={styles.note}>
        {t("storyPreview.price", { price })}
        {!isLoggedIn && <>{" "}<MemberLink href="/login">{t("guideGate.login")}</MemberLink></>}
      </div>
    </div>
  );
}
