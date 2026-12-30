// Running times in seconds. Keep the paid walking order and media out of the public catalogue.
export const filmLengths = {
  WELCOME: 44,
  L001: 63, L002: 60, L003: 55, L006: 60, L009: 56,
  L010: 62, L013: 58, L015: 62, L016: 59, L017: 54,
  L019: 57, L022: 62, L023: 71, L024: 58, L025: 61,
  L031: 56, L032: 57, L036: 60, L039: 59,
} as const;

export const selectedFilmIds = Object.keys(filmLengths).filter((id) => id !== "WELCOME");

export const historicalPhotoOnly = ["L009", "L012", "L014"];

export const historicalImpressions = new Set(["L001", "L002", "L003", "L006", "L010", "L015", "L022", "L023", "L024", "L031"]);
