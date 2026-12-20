"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { RoutePlace } from "@/lib/route-places";
import type { GuidePayload } from "./ProtectedGuide";

function prepare(data: GuidePayload) {
  const byId = new Map(data.places.map((place) => [place.id, place]));
  const locations = data.places.filter((place) => place.kind === "location");
  const getRoutePlaceById = (id: string) => byId.get(id);
  const routePlaces = (ids: string[]) => ids.map(getRoutePlaceById).filter((p): p is RoutePlace => !!p);
  return { ...data, locations, getRoutePlaceById, routePlaces };
}

const GuideData = createContext<ReturnType<typeof prepare> | null>(null);

export function GuideProvider({ data, children }: { data: GuidePayload; children: ReactNode }) {
  const value = useMemo(() => prepare(data), [data]);
  return <GuideData.Provider value={value}>{children}</GuideData.Provider>;
}

export function useGuideData() {
  const guide = useContext(GuideData);
  if (!guide) throw new Error("Missing authorized guide data");
  return guide;
}
