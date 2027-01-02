import type { Locale } from "../../i18n/config";
import { filmCopy } from "../location/film-copy";
import { trialEntry } from "../guide/trial-entry";

// Keep the structured answers and the on-page FAQ in sync across film releases.
export function homeFaq(locale: Locale, t: (key: string) => string) {
  const trial = trialEntry(false);
  return [1, 2, 3, 4].map(number => {
    let answer = t(`faq${number}A`);
    if (number === 2) answer = trial.films ? filmCopy[locale].note : t("filmsOff");
    if (number === 4 && !trial.films) answer = t("accountWithoutFilms");
    return { question: t(`faq${number}Q`), answer, action: number === 2 ? trial : null };
  });
}
