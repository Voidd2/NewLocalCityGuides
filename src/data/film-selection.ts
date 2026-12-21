// Running times in seconds. Keep the paid walking order and media out of the public catalogue.
export const filmLengths = {
  WELCOME: 75,
  L001: 47, L002: 42, L003: 43, L006: 44, L009: 45,
  L010: 43, L013: 45, L015: 47, L016: 45, L017: 44,
  L019: 44, L022: 49, L023: 60, L024: 45, L025: 43,
  L031: 45, L032: 48, L036: 43, L039: 48,
} as const;

export const selectedFilmIds = Object.keys(filmLengths).filter((id) => id !== "WELCOME");

export const historicalPhotoOnly = ["L009", "L012", "L014"];
