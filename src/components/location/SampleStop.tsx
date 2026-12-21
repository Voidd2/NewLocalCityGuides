"use client";

import { SeenButton } from "./SeenButton";
import { isLocationVideoPublished } from "@/data/video-status";
import { TicketPanel } from "@/components/activiteiten/Tickets";
import { Suspense, useState, useLayoutEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BookOpen, Check, LocateFixed, MapPin, ScanEye } from "lucide-react";
import { DashboardBack, MemberLink as Link } from "../guide/MemberNavigation";
import { useAuth } from "@/lib/auth-context";
import type { Locale } from "@/i18n/config";
import type { LocationData } from "@/data/locations";
import type { comparisonFor } from "./display-media";
import { MAX_GUIDE_ACCURACY, nearbyCandidate } from "@/lib/guide-navigation";
import { Directions, gpsCopy, startHere } from "@/components/map/Directions";
import { useGeolocation } from "@/lib/use-geolocation";
import { haversineMeters } from "@/lib/route-engine";
import { sampleLink, sampleView, sampleWalk } from "@/lib/sample-walk";
import { Favourite } from "@/components/ontdek/PlaceCard";
import { BeforeAfterSlider } from "@/components/story/BeforeAfterSlider";
import styles from "./SampleStop.module.css";

type Stop = Pick<LocationData, "name" | "id" | "image" | "coords"> & {
  comparison: ReturnType<typeof comparisonFor>;
};
const choices = ["a", "b", "c"] as const;

function Question({ index }: { index: number }) {
  const { id, answer } = sampleWalk[index];
  const t = useTranslations("sample");
  const [picked, setPicked] = useState<number | null>(null);
  const option = (n: number) => t(id + "." + choices[n]);
  return (
    <section className={styles.quiz} aria-labelledby="question">
      <div className="walk-label">
        <ScanEye size={18} />
        {t("quiz")}
      </div>
      <h2 id="question">{t(id + ".question")}</h2>
      <div className={styles.options}>
        {choices.map((key, n) => (
          <button
            type="button"
            key={key}
            aria-pressed={picked === n}
            data-answer={picked !== null && n === answer}
            onClick={() => setPicked(n)}
          >
            {option(n)}
            {picked !== null && n === answer && <Check size={18} />}
          </button>
        ))}
      </div>
      <div className={styles.response} aria-live="polite">
        {picked === null ? (
          <button type="button" onClick={() => setPicked(-1)}>
            {t("reveal")}
          </button>
        ) : (
          <span>{picked === answer ? t("yes") : t(id + ".solution")}</span>
        )}
      </div>
    </section>
  );
}

// Only public stop names and the reading view go into the URL. GPS fixes never leave the device.
export function SampleStop({ stops }: { stops: Stop[] }) {
  return (
    <Suspense fallback={<Step index={0} stop={stops[0]} reading={false} />}>
      <Walk stops={stops} />
    </Suspense>
  );
}

function Walk({ stops }: { stops: Stop[] }) {
  const { index, reading } = sampleView(useSearchParams().toString());
  useLayoutEffect(() => {
    window.scrollTo({ top: 0 });
    document.getElementById("sample-heading")?.focus({ preventScroll: true });
  }, [index, reading]);
  return <Step key={index + "-" + reading} index={index} stop={stops[index]} reading={reading} />;
}

function Step({ stop, index, reading }: { stop: Stop; index: number; reading: boolean }) {
  const { isLoggedIn, hasPaid } = useAuth();
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const gps = useGeolocation();
  const near = nearbyCandidate([stop], gps.position);
  const distance = stop.coords && gps.position ? Math.round(haversineMeters(stop.coords, gps.position)) : null;
  const feedback = near
    ? t("sample.near", { name: sampleWalk[index].label })
    : gps.position && gps.position.accuracy > MAX_GUIDE_ACCURACY
      ? gpsCopy[locale].imprecise
      : distance !== null
        ? t("sample.distance", { meters: distance })
        : gps.status === "requesting"
          ? gps.errorCode ? gpsCopy[locale].retry : t("walk.searching")
          : gps.status !== "idle"
            ? t("walk.blocked")
            : "";
  const media = stop.comparison;
  const copy = (key: string) => t("sample." + stop.id + "." + key);

  function open(target: number, story = false) {
    if (target === index && story === reading) return;
    gps.disableLocation();
    const href = sampleLink(target, story);
    window.history.pushState(null, "", "/" + locale + href);
  }

  return (
    <div className="walk-wrap sample-stop">
      {isLoggedIn && <DashboardBack className="mb-4" />}
      <div className="story-top">
        <span className="walk-label">
          <MapPin size={16} />
          {t("sample.try")}
        </span>
        {hasPaid && <Favourite id={stop.id} name={stop.name} />}
      </div>
      {media ? (
        <BeforeAfterSlider {...media} locale={locale} />
      ) : (
        !reading &&
        stop.image && (
          <div className="sample-photo">
            <Image
              src={stop.image}
              alt={stop.name}
              fill
              priority
              sizes="(max-width:760px) 95vw,720px"
              className="object-cover"
            />
          </div>
        )
      )}
      {!reading && !isLoggedIn && <div className={styles.stats}>{t("sample.hint")}</div>}
      <h1 id="sample-heading" tabIndex={-1} className="story-heading">
        {reading ? copy("title") : stop.name}
      </h1>
      {!reading ? (
        <div>
          <p>{copy("intro")}</p>
          <div className="sample-tools">
            <Directions place={stop} locale={locale} compact />
            <button
              aria-pressed={gps.enabled}
              className="walk-text-link"
              onClick={gps.enabled ? gps.disableLocation : gps.requestLocation}
            >
              <LocateFixed size={18} />
              {gps.enabled ? t("sample.off") : t("sample.gps")}
            </button>
          </div>
          <p role="status">{feedback}</p>
          <button className="walk-button" onClick={() => open(index, true)}>
            <Check size={19} />
            {t(isLoggedIn ? "sample.hero" : "walk.here")}
          </button>
          {!isLoggedIn && <button className="walk-text-link" onClick={() => open(index, true)}>
            <BookOpen size={18} />
            {t("sample.remote")}
          </button>}
        </div>
      ) : (
        <article>
          <Question index={index} />
          <p>{copy("lead")}</p>
          <p>{copy("story")}</p>
          <p>{copy("look")}</p>
          <SeenButton id={stop.id} locale={locale}/>
          {hasPaid ? <section className={styles.end}>
            {isLocationVideoPublished(stop.id) && <Link className="walk-button" href={`/films?film=${stop.id}`}>
              {t("location.watchVideo")} <ArrowRight size={17} />
            </Link>}
            <Link className="walk-text-link" href={`/plan?start=${stop.id}`}>{startHere[locale]} <ArrowRight size={17} /></Link>
          </section> : <section className={styles.end}>
            <h2>{t("sample.more")}</h2>
            <div>{t("sample.follow")}</div>
            <Link href="/pricing" className="walk-button">
              {t("sample.viewGuide")}
              <ArrowRight size={17} />
            </Link>
            {isLocationVideoPublished(stop.id) && (
              <Link className="walk-text-link" href="/trial">
                {t("guideGate.trial")}
              </Link>
            )}
          </section>}
          <TicketPanel id="L041" placement="sample" />
          <button type="button" className={"walk-text-link " + styles.back} onClick={() => open(index)}>
            <ArrowLeft size={17} />
            {t("sample.back")}
          </button>
        </article>
      )}
    </div>
  );
}
