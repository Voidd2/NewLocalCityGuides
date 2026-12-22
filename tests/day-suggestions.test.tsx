import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { DaySuggestions } from "../src/components/dashboard/DaySuggestions";
import { publicEntities, publicEntityPath } from "../src/data/public-entities";
import { locales } from "../src/i18n/config";

vi.mock("../src/components/guide/MemberNavigation", () => ({ MemberLink: "a" }));

describe("optional day suggestions", () => {
  it.each(locales)("links to museum tickets and the family shop’s opening hours in %s", locale => {
    const markup = renderToStaticMarkup(
      <NextIntlClientProvider locale={locale} messages={{}} timeZone="Europe/Amsterdam">
        <DaySuggestions />
      </NextIntlClientProvider>,
    );
    expect(markup.match(/<img /g)).toHaveLength(3);
    expect(markup.match(/<a /g)).toHaveLength(3);
    for (const id of ["L024", "L029"]) {
      const museum = publicEntities.find(entity => entity.sourceId === id)!;
      expect(markup).toContain(`href="${publicEntityPath(museum)}#tickets"`);
    }
    expect(markup).toContain('href="/leiden/schaapsvishandel"');
    expect(markup).toContain({ nl: "familiebedrijf", en: "family’s shop", de: "unserer Familie" }[locale]);
    expect(markup).toContain({ nl: "betaal je apart", en: "cost extra", de: "bezahlst du separat" }[locale]);
  });
});
