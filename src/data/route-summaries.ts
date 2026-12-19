import { publicRoutePreviews } from "./public-route-seo";
import type { RouteData } from "./routes";

export type RouteSummary = Omit<RouteData, "locationIds" | "isLoop" | "featuredLocalStop" | "dateVariant" | "conditionalStops" | "activeVariant">;

// Derive the dashboard cards from public metadata only. Never import the itinerary here.
export const routeSummaries: RouteSummary[] = publicRoutePreviews.map((preview) => ({
  id: preview.slug,
  slug: preview.slug,
  title: preview.copy.nl.title,
  subtitle: preview.copy.nl.subtitle,
  description: preview.copy.nl.intro,
  duration: preview.duration.nl,
  stops: preview.approximateStops,
  distance: preview.distance,
  type: preview.type,
  tags: preview.tags.nl,
  popular: preview.popular,
  kidFriendly: preview.familyFriendly,
  image: preview.image,
}));
