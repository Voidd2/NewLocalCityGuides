import { locations } from "../data/locations";
import { excludeNearby } from "./preference-values";
export * from "./preference-values";

export function omittedStops(seen: string[], passed: string[]) {
  return excludeNearby(seen, passed, locations);
}
