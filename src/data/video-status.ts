// Only the availability flags are needed by cards and players. The full
// manifest builds production notes from the catalogue on the server.
import { selectedFilmIds } from "./film-selection";
import { publishedVideos } from "./published-videos";

export function isLocationVideoPublished(locationId: string): boolean {
  return Object.hasOwn(publishedVideos, locationId) && Boolean(publishedVideos[locationId]);
}

export function isLocationVideoPlanned(locationId: string): boolean {
  return selectedFilmIds.includes(locationId) || isLocationVideoPublished(locationId);
}
