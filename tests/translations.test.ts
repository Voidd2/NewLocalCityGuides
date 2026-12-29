import { describe, expect, it } from "vitest";
import de from "../messages/de.json";
import en from "../messages/en.json";
import nl from "../messages/nl.json";

function flatten(value: object, prefix = ""): [string, string][] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "string" ? [[prefix + key, child] as [string, string]] : flatten(child, `${prefix}${key}.`));
}
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)/g)].map((match) => match[1]).sort();

describe("interface translations", () => {
  const dutch = new Map(flatten(nl));

  it.each([["en", en], ["de", de]])("%s has the same keys and placeholders as nl", (_locale, messages) => {
    const translated = new Map(flatten(messages));
    expect([...translated.keys()].sort()).toEqual([...dutch.keys()].sort());
    for (const [key, text] of translated) expect(placeholders(text), key).toEqual(placeholders(dutch.get(key)!));
  });

  it("writes German with umlauts and ß", () => {
    const asciiSpelling = /(?<!\p{L})(fur|uber|zuruck|konnen|mochtest|wahlen?|nachste\w*|offnen|Offnungszeiten|personlich\w*|Aktivitaten|verfugbar\w*|vollstandig\w*|hinzufugen|spater|fruher|Strassen|Spass|Fuss|grosse\w*|Stadtfuhrer|Nahe)(?!\p{L})/iu;
    expect(flatten(de).filter(([, text]) => asciiSpelling.test(text))).toEqual([]);
  });
});
