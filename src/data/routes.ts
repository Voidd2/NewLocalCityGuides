import { routeSummaries } from "./route-summaries";

export interface RouteData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  duration?: string;
  stops: number;
  distance: string;
  type: "walking" | "cycling";
  tags: string[];
  popular: boolean;
  kidFriendly: boolean;
  image: string | null;
  locationIds: string[];
  isLoop?: boolean;
  featuredLocalStop?: "schaapsvis-daily";
  dateVariant?: "leidens-ontzet";
  conditionalStops?: Array<"nieuwe-rijn-market">;
  activeVariant?: "leidens-ontzet";
}

const itineraries: Record<string, Pick<RouteData, "locationIds" | "featuredLocalStop" | "conditionalStops" | "dateVariant">> = {
  "centrum-route": {
    locationIds: ["L001", "L003", "L002", "L004", "L006", "L007", "L008", "L005", "L011"],
    featuredLocalStop: "schaapsvis-daily",
    conditionalStops: ["nieuwe-rijn-market"],
  },
  "buiten-de-stad": {
    locationIds: ["L015", "L017", "L016", "L010", "L014", "L009", "L035", "L018"],
    dateVariant: "leidens-ontzet",
  },
  "markt-en-ambacht": {
    locationIds: ["L003", "L002", "L023", "L024", "L013", "L042", "L019", "L001"],
    featuredLocalStop: "schaapsvis-daily",
    conditionalStops: ["nieuwe-rijn-market"],
  },
};

export const routes: RouteData[] = routeSummaries.map((summary) => {
  const itinerary = itineraries[summary.id];
  return { ...summary, ...itinerary, isLoop: true, stops: itinerary.locationIds.length };
});

export function getRouteBySlug(slug: string): RouteData | undefined {
  return routes.find((r) => r.slug === slug);
}
