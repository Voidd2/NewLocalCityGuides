"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowRight, BookOpen, Check, LocateFixed, MapPin, Navigation } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { LocationData } from "@/data/locations";
import { directions, MAX_GUIDE_ACCURACY, nearbyCandidate } from "@/lib/guide-navigation";
import { useGeolocation } from "@/lib/use-geolocation";
import { haversineMeters } from "@/lib/route-engine";
import { Favourite } from "@/components/ontdek/PlaceCard";

type Stop = Pick<LocationData, "name" | "id" | "image" | "coords">;
export function SampleStop({ stop }: { stop: Stop }) {
  const t = useTranslations();
  const gps = useGeolocation();
  const [reading, setReading] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const near = nearbyCandidate([stop], gps.position);
  const distance = stop.coords && gps.position ? Math.round(haversineMeters(stop.coords, gps.position)) : null;
  const feedback = near
    ? t("sample.close")
    : gps.position && gps.position.accuracy > MAX_GUIDE_ACCURACY
      ? t("walk.inaccurate")
      : distance !== null
        ? t("sample.distance", { meters: distance })
        : gps.status === "requesting"
          ? t("walk.searching")
          : gps.status !== "idle"
            ? t("walk.blocked")
            : "";

  function changeView(next: boolean) {
    gps.disableLocation();
    setReading(next);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="walk-wrap sample-stop">
      <div className="story-top">
        <span className="walk-label">
          <MapPin size={16} />
          {t("walk.free")}
        </span>
        <Favourite id={stop.id} name={stop.name} />
      </div>
      {!reading && stop.image && (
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
      )}
      <h1 tabIndex={-1} ref={heading} className="story-heading">
        {reading ? t("sample.title") : stop.name}
      </h1>
      {!reading ? (
        <div>
          <p>{t("sample.intro")}</p>
          <div className="sample-tools">
            <a href={directions(stop)} target="_blank" rel="noreferrer" className="walk-text-link">
              <Navigation size={17} />
              {t("walk.directions")}
            </a>
            <button
              aria-pressed={!!gps.position}
              className="walk-text-link"
              onClick={gps.position || gps.status === "requesting" ? gps.disableLocation : gps.requestLocation}
            >
              <LocateFixed size={18} />
              {gps.position || gps.status === "requesting" ? t("sample.off") : t("sample.gps")}
            </button>
          </div>
          <p role="status">{feedback}</p>
          <button className="walk-button" onClick={() => changeView(true)}>
            <Check size={19} />
            {t("walk.here")}
          </button>
          <button className="walk-text-link" onClick={() => changeView(true)}>
            <BookOpen size={18} />
            {t("sample.remote")}
          </button>
        </div>
      ) : (
        <article>
          <p>{t("sample.first")}</p>
          <p>{t("sample.second")}</p>
          <p>{t("sample.look")}</p>
          <Link href="/routes/centrum-route" className="walk-button">
            {t("sample.route")} <ArrowRight size={17} />
          </Link>
          <button className="walk-text-link" onClick={() => changeView(false)}>
            {t("sample.return")}
          </button>
        </article>
      )}
    </div>
  );
}
