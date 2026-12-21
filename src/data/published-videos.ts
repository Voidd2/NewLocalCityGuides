import { filmLengths, historicalImpressions } from "./film-selection";

// Build-time release switch. Media endpoints still verify a signed-in session on every request.
export const publishedVideos: Partial<Record<string, {
  poster: string;
  durationSeconds: number;
  aiImpression: boolean;
}>> = process.env.NEXT_PUBLIC_LEIDEN_FILMS === "1"
  ? Object.fromEntries(Object.entries(filmLengths).map(([id, durationSeconds]) => [
      id, { durationSeconds, poster: `/api/premium/media/${id}/poster.webp`, aiImpression: historicalImpressions.has(id) },
    ]))
  : {};
