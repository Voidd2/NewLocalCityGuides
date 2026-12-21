"use client";

import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { BusTrip } from "@/lib/visit-journey";
import { liveDeparture, type Departure } from "@/lib/live-departure";

const copy = {
  nl: { checking: "Vertrek controleren…", missing: "Geen actuele vertrektijd. Controleer je reis in de kaartenapp.", cancelled: "Deze rit valt uit. Kies een andere verbinding.", skipped: "Deze bus slaat de instaphalte over.", expected: "Verwacht vertrek", updated: "Bijgewerkt" },
  en: { checking: "Checking departure…", missing: "No live departure time. Check your trip in your maps app.", cancelled: "This trip is cancelled. Choose another service.", skipped: "This bus skips your boarding stop.", expected: "Expected departure", updated: "Updated" },
  de: { checking: "Abfahrt wird geprüft…", missing: "Keine aktuelle Abfahrtszeit. Prüfe die Fahrt in deiner Karten-App.", cancelled: "Die Fahrt fällt aus. Wähle eine andere Verbindung.", skipped: "Dieser Bus lässt deine Einstiegshaltestelle aus.", expected: "Erwartete Abfahrt", updated: "Stand" },
};

export function LiveDeparture({ trip }: { trip: BusTrip }) {
  const { lineCode, number, serviceDay, boardIndex, leaves } = trip;
  const t = copy[useLocale() as Locale];
  const key = [lineCode, number, serviceDay, boardIndex, leaves].join("/");
  const [check, setCheck] = useState<{ key: string; value: Departure | null }>();
  const live = check?.key === key ? check.value : undefined;

  useEffect(() => {
    let active = true;
    let request: AbortController | undefined;
    async function refresh() {
      if (document.hidden || request) return;
      request = new AbortController();
      const timer = setTimeout(() => request?.abort(), 7500);
      let value: Departure | null = null;
      try {
        // The entire Leiden feed is shared. Never send the stop, trip or location.
        const response = await fetch("/api/bus-departures", { cache: "no-store", credentials: "omit", signal: request.signal });
        if (response.status === 200) {
          value = liveDeparture(await response.json(), { lineCode, number, serviceDay, boardIndex, leaves }, Date.now());
        }
      } catch { /* The scheduled route remains available offline. */ }
      finally {
        clearTimeout(timer);
        request = undefined;
      }
      if (active) setCheck({ key, value });
    }
    void refresh();
    const timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      request?.abort();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [lineCode, number, serviceDay, boardIndex, leaves, key]);

  return <div role="status" className="rounded-xl bg-white px-3 py-2">
    {live === undefined ? t.checking : !live ? t.missing : <>
      {live.kind === "expected" ? <strong>{t.expected} {live.expected}</strong> : <b className="text-orange-800">{t[live.kind]}</b>}
      <small>{t.updated} {live.updated} · OVapi</small>
    </>}
  </div>;
}
