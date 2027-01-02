import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { FilmLibrary } from "../src/components/location/FilmLibrary";
import { FilmLibraryLink } from "../src/components/location/FilmLibraryLink";
import { GuideFilm, FilmOffer } from "../src/components/location/GuideFilm";
import type { Locale } from "../src/i18n/config";

const state = vi.hoisted(() => ({ language: null as Locale | null, hasGuide: true }));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ isLoggedIn: true, hasGuide: state.hasGuide, user: { id: "reader", ...state } }),
}));
vi.mock("@/i18n/navigation", () => ({ Link: "a" }));
vi.mock("@/i18n/config", () => import("../src/i18n/config"));
vi.mock("@/data/video-status", () => ({ isLocationVideoPublished: () => true, canWatchFilm: () => true }));
vi.mock("@/data/published-videos", () => {
  const clip = { poster: "/poster.webp", durationSeconds: 60, aiImpression: true };
  return { publishedVideos: { WELCOME: clip, L001: clip, L023: clip } };
});
vi.mock("../src/components/location/FilmSummary", () => ({
  FilmSummary: ({ locale, id }: { locale: Locale; id: string }) => <section lang={locale}>summary-{id}-{locale}</section>,
}));

const films = [
  { id: "WELCOME", name: "Welkom in Leiden", thumbnail: "/welcome.webp" },
  { id: "L001", name: "De Burcht", thumbnail: "/burcht.webp" },
  { id: "L023", name: "De Waag", thumbnail: "/waag.webp" },
];
function render(children: React.ReactNode, language: Locale | null, paid = true) {
  state.language = language;
  state.hasGuide = paid;
  return renderToStaticMarkup(<NextIntlClientProvider locale="nl" messages={{}} timeZone="Europe/Amsterdam">
    {children}
  </NextIntlClientProvider>);
}

describe("film and guide language", () => {
  it.each([
    ["en", "Welcome to Leiden", "All films", "Subtitles", "Watch video"],
    ["de", "Willkommen in Leiden", "Alle Filme", "Untertitel", "Video ansehen"],
    ["nl", "Welkom in Leiden", "Alle films", "Ondertiteling", "Bekijk video"],
  ] as const)("uses %s across the library, walk, trial and written summary", (language, welcome, list, captions, watch) => {
    const intro = render(<FilmLibrary films={films} initial="WELCOME" />, language);
    expect(intro).toContain(welcome);
    expect(intro).toContain(list);
    expect(intro).not.toContain("summary-WELCOME");
    if (language !== "nl") expect(intro).not.toContain("Welkom in Leiden");
    for (const film of films.slice(1)) {
      for (const page of [
        render(<FilmLibrary films={films} initial={film.id} />, language),
        render(<GuideFilm {...film} />, language, false),
      ]) {
        expect(page).toContain(`/api/premium/media/${film.id}/${language}.vtt`);
        expect(page).toContain(`summary-${film.id}-${language}`);
        expect(page).toContain(`aria-label="${captions}"`);
        expect(page).toContain(`value="${language}" selected=""`);
        expect(page).not.toMatch(/AI-generated|historische impressie|mit KI/);
      }
      expect(render(<FilmOffer {...film} />, language)).toContain(watch);
      expect(render(<FilmLibraryLink id={film.id} />, language)).toContain(watch);
    }
    expect(render(<FilmOffer />, language)).toContain(welcome);
  });

  it("explains the relief of Leiden in the selected language for the welcome film and audio guide", () => {
    const film = <GuideFilm id="WELCOME" name="Leiden" />;
    expect(render(film, "nl")).toContain("Watergeuzen");
    expect(render(film, "en")).toContain("Sea Beggars");
    expect(render(film, "en")).not.toContain("Wie bevrijdde");
    expect(render(<GuideFilm id="WELCOME" name="Leiden" audioOnly />, "de")).toContain("Wassergeusen");
    expect(render(film, "nl")).toContain("Louis Boisot");
  });

  it("only requests audio playback on explicit start, with controls as a fallback", () => {
    const listen = (autoStart: boolean) => render(<GuideFilm {...films[1]} audioOnly autoStart={autoStart} />, "en");
    expect(listen(false)).not.toMatch(/autoPlay/i);
    expect(listen(true)).toMatch(/<audio[^>]*autoPlay/i);
    expect(listen(true)).toContain("controls");
    expect(listen(true)).toContain("/api/premium/media/L001/audio-en.mp3");
    expect(listen(true)).not.toContain("<video");
  });

  it("uses the page language for existing accounts until a language is picked", () => {
    const player = <GuideFilm id="L023" name="De Waag" />;
    expect(render(player, null)).toContain("summary-L023-nl");
    expect(render(player, "en")).toContain("summary-L023-en");
    expect(render(player, null)).not.toContain("summary-L023-en");
  });

  it.each(["nl", "de", "en"] as const)("keeps English narration and transcript alongside the %s summary", (locale) => {
    const audio = render(<GuideFilm id="L001" name="De Burcht" audioOnly />, locale);
    expect(audio).toContain("L001/audio-en.mp3");
    expect(audio).toContain("L001/en.vtt");
    expect(audio).not.toMatch(/L001\/(nl\.vtt|de\.vtt|video\.mp4)/);
    expect(audio).toContain(`summary-L001-${locale}`);
  });
});
