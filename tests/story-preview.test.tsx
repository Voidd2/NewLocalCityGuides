import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemberNavigation } from "../src/components/guide/MemberNavigation";
import { StoryPreview } from "../src/components/location/StoryPreview";
import { EntityMemberPanel } from "../src/components/seo/EntityMemberPanel";
import { filmLengths } from "../src/data/film-selection";
import { publicEntities } from "../src/data/public-entities";
import { publicStoryPreviews } from "../src/data/public-story-previews";
import { getLocationStory } from "../src/data/stories";
import { locales } from "../src/i18n/config";
import { placePreview } from "../src/lib/place-previews";
import { formatGuidePrice } from "../src/lib/product";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const auth = vi.hoisted(() => ({ isLoggedIn: false, hasGuide: false, sessionError: false }));
vi.mock("@/lib/auth-context", () => ({ useAuth: () => auth, SessionNotice: () => null }));
vi.mock("@/lib/product", () => import("../src/lib/product"));
vi.mock("@/i18n/navigation", () => ({ Link: "a", useRouter: () => ({}), usePathname: () => "/leiden/attractions/de-burcht" }));
vi.mock("@/components/routes/RoutePickerModal", () => ({ RoutePickerModal: () => null }));

describe.each(locales)("Public story previews · %s", locale => {
  const messages = { nl, en, de }[locale];
  const excerpt = messages.sample.L001.story;
  const render = (element: React.ReactNode) => renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Europe/Amsterdam">
      <MemberNavigation>{element}</MemberNavigation>
    </NextIntlClientProvider>,
  );
  const preview = () => render(<StoryPreview excerpt={excerpt} cover="/burcht.webp" seconds={filmLengths.L001} />);

  beforeEach(() => {
    Object.assign(auth, { isLoggedIn: false, hasGuide: false, sessionError: false });
  });

  it("shows a cover, actual duration, teaser and two guide links without fetching any film", () => {
    const html = preview();
    expect(html).toContain("data-locked-film");
    expect(html).toContain(messages.storyPreview.film);
    expect(html).toContain("1:03");
    expect(html).toContain(excerpt);
    expect(html.indexOf("data-locked-film")).toBeLessThan(html.indexOf(excerpt));
    expect(html.indexOf(excerpt)).toBeLessThan(html.indexOf("data-full-story"));
    expect(html).toContain(messages.entityPage.readFullStory);
    expect(html.match(/href="\/pricing"/g)).toHaveLength(2);
    expect(html).toContain(formatGuidePrice(locale));
    expect(html).toContain('href="/login"');
    expect(html).not.toMatch(/<(video|track|source|audio)\b|\/api\/premium|\.mp4|\.vtt|Texel/i);
  });

  it("opens the guide dialog for a trial member without prompting another login", () => {
    auth.isLoggedIn = true;
    const html = preview();
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(2);
    expect(html).not.toContain('href="/login"');
    expect(html).not.toContain("/api/premium");
  });

  it("offers only the story when no film has been released", () => {
    const html = render(<StoryPreview excerpt={excerpt} cover="/burcht.webp" />);
    expect(html).not.toContain("data-locked-film");
    expect(html).toContain("data-full-story");
    expect(html).not.toContain("burcht.webp");
  });

  it("keeps the public cover and teaser links readable without a session service", () => {
    const html = preview();
    auth.sessionError = true;
    expect(preview()).toEqual(html);
  });

  it("avoids a second purchase prompt on session errors for members or for existing buyers", () => {
    Object.assign(auth, { isLoggedIn: true, sessionError: true });
    expect(preview()).not.toContain('href="/pricing"');
    Object.assign(auth, { isLoggedIn: true, sessionError: false, hasGuide: true });
    expect(preview()).not.toContain("data-story-preview");
    const paid = render(<EntityMemberPanel id="L001" name="De Burcht" href="/locations/de-burcht" canAdd={false} />);
    expect(paid).toContain('href="/locations/de-burcht?view=story"');
    expect(paid).not.toContain('href="/pricing"');
  });

  it("keeps all public story hooks short, separate from the guide and tied to a real story", () => {
    const hooks = { ...publicStoryPreviews, L001: messages.sample.L001 };
    const ids = publicEntities.filter(e => placePreview(e.sourceId) && !["L041", "S012"].includes(e.sourceId))
      .map(e => e.sourceId);
    expect(Object.keys(hooks).sort()).toEqual(ids.sort());
    for (const id of ids) {
      const hook = id === "L001" ? excerpt : publicStoryPreviews[id]![locale];
      const story = getLocationStory(id)!.readingText[locale];
      expect(hook.length).toBeLessThanOrEqual(180);
      expect(hook.endsWith("?")).toBe(true);
      expect(story).not.toContain(hook);
    }
  });
});
