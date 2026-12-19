"use client";

import { Suspense, useMemo, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowUpRight,
  Heart,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { affiliateOffers } from "@/data/affiliate-offers";
import { discoverPlaces, findPlaces } from "@/lib/discovery";
import { directions, MAX_GUIDE_ACCURACY } from "@/lib/guide-navigation";
import { useGeolocation } from "@/lib/use-geolocation";
import { useAuth } from "@/lib/auth-context";
import { RoutePickerModal } from "@/components/routes/RoutePickerModal";
import { PlaceCard, useFavourites } from "./PlaceCard";

const GuideMap = dynamic(() => import("../map/MapLibreMap").then((m) => m.MapLibreMap), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-warm-100" />,
});

function filtersFromUrl() {
  const params = new URLSearchParams(location.search);
  return { query: params.get("q") ?? "", category: params.get("category") ?? "", selected: params.get("place") };
}

// Subscribe to client-side menu navigation without turning the whole index into a client-only page.
function FilterNavigation({ sync }: { sync: (value: ReturnType<typeof filtersFromUrl>) => void }) {
  const params = useSearchParams();
  useEffect(() => {
    const frame = requestAnimationFrame(() => sync(filtersFromUrl()));
    return () => cancelAnimationFrame(frame);
  }, [params, sync]);
  return null;
}

export function OntdekPage({ map = false }: { map?: boolean }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { hasPaid } = useAuth();
  const saved = useFavourites();
  const gps = useGeolocation();
  const [filters, setFilters] = useState<{ query: string; category: string; selected: string | null }>({
    query: "",
    category: "",
    selected: null,
  });
  const [limit, setLimit] = useState(12);
  const [picker, setPicker] = useState(false);
  const [notice, setNotice] = useState("");
  const [today, setToday] = useState<Date | null>(null);
  const { category, query, selected } = filters;
  const selection = useRef<HTMLElement>(null);
  useEffect(() => {
    function read() {
      setFilters(filtersFromUrl());
      setToday(new Date());
    }
    const frame = requestAnimationFrame(read);
    window.addEventListener("focus", read);
    window.addEventListener("popstate", read);
    window.addEventListener("pageshow", read);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", read);
      window.removeEventListener("pageshow", read);
      window.removeEventListener("focus", read);
    };
  }, []);
  const items = useMemo(() => discoverPlaces(locale, today ?? new Date(0)), [today, locale]);
  const results = findPlaces(items, query, category, saved, gps.position);
  const current = results.find((place) => place.id === selected);
  const activePlace = current?.id;
  useEffect(() => {
    if (!activePlace || !map) return;
    const frame = requestAnimationFrame(() => {
      if (window.matchMedia("(max-width:767px)").matches) selection.current?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [activePlace, map]);
  const pins = results.flatMap((place) =>
    place.coords
      ? [{ id: place.id, kind: place.kind, name: place.name, category: place.category, ...place.coords }]
      : [],
  );
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  const switchPath = (map ? "/ontdek" : "/map") + (params.size ? "?" + params.toString() : "");
  function update(query: string, category: string, selected: string | null = null) {
    setFilters({ query, category, selected });
    setNotice("");
    if (!selected) setLimit(12);
    const url = new URL(location.href);
    const fields = { q: query, category, place: selected };
    for (const [key, value] of Object.entries(fields)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
  }
  function distance(value: number) {
    if (!gps.position) return undefined;
    if (!Number.isFinite(value)) return t("walk.unknown");
    return value < 1000
      ? "≈ " + Math.round(value) + " m"
      : "≈ " + (value / 1000).toLocaleString(locale, { maximumFractionDigits: 1 }) + " km";
  }
  const categories = ["", "attractions", "museums", "markets", "local"];
  if (items.some((p) => p.section === "event")) categories.push("event");
  const categoryLabel = (key: string) =>
    key === "event" ? t("walk.event") : key ? t("entityPage.sections." + key) : t("walk.allTypes");
  const requesting = gps.status === "requesting";
  const locationNote = gps.position
    ? t(gps.position.accuracy > MAX_GUIDE_ACCURACY ? "walk.inaccurate" : "walk.nearNote")
    : requesting
      ? t("walk.searching")
      : gps.status !== "idle"
        ? t("walk.blocked")
        : null;
  const clear = () => update("", "");
  const empty = (
    <div className="no-results">
      <p>{t(category === "saved" && saved.size === 0 ? "walk.noSaved" : "walk.empty")}</p>
      <button className="walk-text-link" onClick={clear}>
        {t("walk.clear")}
      </button>
    </div>
  );
  const select = (id: string) => update(query, category, id === selected ? null : id);
  return (
    <div className={`walk-wrap guide-page discovery ${map ? "map-page" : ""}`}>
      <Suspense fallback={null}>
        <FilterNavigation sync={setFilters} />
      </Suspense>
      <div className="walk-section-head">
        <h1>{t(map ? "walk.useMap" : "walk.explore")}</h1>
        <Link href={switchPath} className="walk-text-link">
          {map ? <List size={19} /> : <MapIcon size={19} />}
          {t(map ? "walk.viewList" : "home.openMap")}
        </Link>
      </div>
      <div className="place-tools">
        <label className="search-field">
          <Search size={20} />
          <input
            type="search"
            value={query}
            onChange={(e) => update(e.target.value, category)}
            placeholder={t("walk.find")}
            aria-label={t("walk.find")}
          />
        </label>
        <button
          className="filter-option locate"
          aria-pressed={!!gps.position || requesting}
          onClick={gps.position || requesting ? gps.disableLocation : gps.requestLocation}
        >
          <LocateFixed size={18} />
          {t("walk.near")}
        </button>
      </div>
      <div className="filter-row">
        {categories.map((key) => (
          <button
            key={key}
            className="filter-option"
            aria-pressed={key === category}
            onClick={() => update(query, key)}
          >
            {categoryLabel(key)}
          </button>
        ))}
        <button
          className="filter-option"
          aria-pressed={category === "saved"}
          onClick={() => update(query, category === "saved" ? "" : "saved")}
        >
          <Heart size={16} /> {t("walk.saved")} {saved.size > 0 ? saved.size : null}
        </button>
      </div>
      <div role="status" className="filter-note">
        {locationNote}
      </div>
      {map ? (
        <div className="city-map">
          <div className="map-canvas">
            <GuideMap pins={pins} selectedId={selected} onSelectPin={select} userLocation={gps.position} />
          </div>
          <div className="map-results">
            {current && (
              <article ref={selection} className="map-selected">
                <button onClick={() => update(query, category)} aria-label={t("common.close")}>
                  <X size={20} />
                </button>
                <div className="walk-label">{distance(current.distance) ?? categoryLabel(current.section)}</div>
                <h2>{current.name}</h2>
                <p>{current.intro}</p>
                <Link href={current.href} className="walk-text-link">
                  {t("walk.readMore")}
                  <ArrowUpRight size={17} />
                </Link>
                {current.coords && (
                  <a href={directions(current)} className="walk-text-link" target="_blank" rel="noreferrer">
                    <Navigation size={16} />
                    {t("walk.directions")}
                  </a>
                )}
                {hasPaid && current.coords && (
                  <button className="walk-text-link" onClick={() => setPicker(true)}>
                    <Plus size={17} />
                    {t("map.addToRoute")}
                  </button>
                )}
                {notice && <p role="status">{notice}</p>}
                {hasPaid && current.coords && picker && (
                  <RoutePickerModal
                    placeId={current.id}
                    placeName={current.name}
                    onClose={() => setPicker(false)}
                    onResult={setNotice}
                  />
                )}
              </article>
            )}
            {results.length === 0 ? (
              empty
            ) : (
              <div className="map-list" key={selected}>
                {results.map((place) => (
                  <button key={place.id} onClick={() => select(place.id)} aria-pressed={place.id === selected}>
                    {place.coords ? <MapPin size={18} /> : <List size={18} />}
                    <span>{place.name}</span>
                    <small>{distance(place.distance)}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="result-count" aria-live="polite">
            {t("map.locationsFound", { count: results.length })}
          </div>
          {results.length === 0 ? (
            empty
          ) : (
            <div className="walk-cards">
              {results.slice(0, limit).map((place) => (
                <PlaceCard
                  key={place.id}
                  {...place}
                  label={categoryLabel(place.section)}
                  distance={distance(place.distance)}
                  local={place.section === "local"}
                />
              ))}
            </div>
          )}
          {limit < results.length && (
            <div className="more-places">
              <button className="filter-option" onClick={() => setLimit((n) => n + 12)}>
                {t("walk.more")} <Plus size={18} />
              </button>
            </div>
          )}
          {affiliateOffers.length > 0 && (
            <section className="guide-band">
              <p>{t("walk.partner")}</p>
              {affiliateOffers.map((offer) => (
                <a
                  key={offer.id}
                  href={offer.destinationUrl}
                  rel="sponsored noopener noreferrer"
                  className="walk-text-link"
                >
                  {offer.title[locale]} · {offer.provider}
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
