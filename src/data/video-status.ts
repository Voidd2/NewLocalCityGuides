// Only the availability flags are needed by cards and players. The full
// manifest builds production notes from the catalogue on the server.
import { selectedFilmIds } from "./film-selection";
import { publishedVideos } from "./published-videos";

export function isLocationVideoPublished(locationId: string): boolean {
  return Object.hasOwn(publishedVideos, locationId) && Boolean(publishedVideos[locationId]);
}

// Only after checking the active account. The same rule applies to video,
// audio, posters and captions on both the Worker and Next.js.
export function canWatchFilm(id: string, hasPaid: boolean) {
  return hasPaid === true || id === "WELCOME";
}

export function isLocationVideoPlanned(locationId: string): boolean {
  return selectedFilmIds.includes(locationId) || isLocationVideoPublished(locationId);
}
