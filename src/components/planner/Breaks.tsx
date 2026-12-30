import type { Locale } from "@/i18n/config";
import { Fish, ShoppingBag } from "lucide-react";
import { tastingInfo, nextTastingOpening, tastingStops, type TastingKind } from "@/data/tastings";
import type { VisitOffer } from "@/lib/walk-planner";
import { TastingHours } from "./TastingHours";
import { plannerCopy } from "./copy";
import { familyText } from "./Family";
import css from "./plan.module.css";
export function BreakOption({
  kind,
  offer,
  locale,
  now,
  onToggle,
  included,
  family,
}: {
  kind: TastingKind;
  offer?: VisitOffer;
  locale: Locale;
  now: Date;
  onToggle: (id?: string) => void;
  included: boolean;
  family: boolean;
}) {
  const t = plannerCopy[locale];
  const f = familyText[locale];
  const next = tastingStops
    .filter((p) => p.kind === kind)
    .map((p) => ({ id: p.id, opens: nextTastingOpening(p.id, now)?.getTime() ?? Infinity }))
    .sort((a, b) => a.opens - b.opens)[0];
  const place = tastingInfo(offer?.id ?? next.id, locale, now);
  if (!place) return null;
  const Icon = kind === "fish" ? Fish : ShoppingBag;
  return (
    <aside className={css.fish} data-kind={kind}>
      <div className={css.kicker}>
        <Icon size={20} />
        {place.disclosure}
      </div>
      <h3>{place.title}</h3>
      <p>{place.description}</p>
      {family && offer && <p className="mt-2 font-semibold">{place.family}</p>}
      <small>
        {place.name} · {place.address}
      </small>
      <TastingHours id={place.id} locale={locale} at={now} />
      {offer ? (
        <>
          <small>
            {t.estimate}{" "}
            {offer.arrival.toLocaleTimeString(locale, {
              timeZone: "Europe/Amsterdam",
              hourCycle: "h23",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </small>
          <label>
            <input
              type="checkbox"
              checked={included}
              onChange={(e) => onToggle(e.target.checked ? offer.id : undefined)}
            />
            {kind === "fish" ? t.tasteAction : f.cheese} · +{offer.additionalMinutes} {t.minutes}
          </label>
        </>
      ) : (
        <p className="mt-2 font-medium">{f.hours}</p>
      )}
    </aside>
  );
}
