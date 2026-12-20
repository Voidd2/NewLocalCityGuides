// Editorial production order. Playback depends on publishedVideos.
export const firstFilmIds: readonly string[] = [
  "L023", "L003", "L002", "L001", "L015", "L031", "L022",
];

export const followUpFilmIds: readonly string[] = [
  "L019", "L032", "L036", "L010", "L013", "L025", "L009",
];

export const selectedFilmIds: readonly string[] = [...firstFilmIds, ...followUpFilmIds];
