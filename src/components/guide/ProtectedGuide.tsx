import "server-only";
import type { ReactNode } from "react";
import { getLocale } from "next-intl/server";
import { asLocale } from "@/lib/seo";
import { hasGuideAccess } from "@/lib/guide-access";
import { locations } from "@/data/locations";
import { localSpots } from "@/data/local-spots";
import { publicEntities } from "@/data/public-entities";
import { familyClues } from "@/data/family-clues";
import { criteria } from "@/lib/walk-planner";
import { discoverPlaces } from "@/lib/discovery";
import { routePlaces } from "@/lib/route-places";
import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { GuideProvider } from "./GuideData";
import { GuideGate } from "./GuideGate";

// Keep the catalogue, itinerary and activities out of every static JavaScript chunk.
// This function is called only after a fresh server-side grant check.
async function guidePayload() {
  const locale = asLocale(await getLocale());
  const ids = [...locations, ...localSpots].map(({ id }) => id);
  const places = routePlaces(ids, locale);
  const starts = discoverPlaces(locale, new Date())
    .filter((p) => p.coords)
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
  const aliases = Object.fromEntries(publicEntities
    .filter((p) => p.sourceKind === "location" && p.spotId)
    .map((p) => [p.spotId!, p.sourceId]));
  const clues = Object.fromEntries(Object.entries(familyClues)
    .map(([id, translations]) => [id, translations[{ nl: 0, en: 1, de: 2 }[locale]]]));
  return { places, criteria, starts, aliases, clues };
}
export type GuidePayload = Awaited<ReturnType<typeof guidePayload>>;

export async function ProtectedGuide({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  if (!(await hasGuideAccess())) return fallback ?? <GuideGate />;
  const data = await guidePayload();
  return <PaywallGuard><GuideProvider data={data}>{children}</GuideProvider></PaywallGuard>;
}
