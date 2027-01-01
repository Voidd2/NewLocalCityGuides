import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import de from "../messages/de.json";
import en from "../messages/en.json";
import nl from "../messages/nl.json";

const css = readFileSync("src/app/globals.css", "utf8");
const token = (name: string) => css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i"))![1];

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function keys(value: unknown, path = ""): string[] {
  return value && typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) => keys(child, `${path}.${key}`))
    : [path];
}

describe("interface accessibility", () => {
  it("keeps button and accent text at WCAG AA contrast", () => {
    for (const background of ["#ffffff", token("warm-50"), token("orange-50")]) {
      expect(contrast(token("orange-600"), background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token("gray-500"), background)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(token("orange-700"), "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });

  it("does not use the light orange or grey tints for text or solid buttons", () => {
    const offenders = readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx"))
      .filter((file) => /(?<![\w-])(?:(?:bg|text)-orange-500|text-gray-[34]00)(?![\w/])/.test(readFileSync(join("src", file), "utf8")));
    expect(offenders).toEqual([]);
  });

  it("offers the same interface labels in every language", () => {
    expect(keys(en).sort()).toEqual(keys(nl).sort());
    expect(keys(de).sort()).toEqual(keys(nl).sort());
  });

  it("writes German interface text with umlauts", () => {
    const stripped = /\b(?:fur|uber|wahlen?|konnen|mochtest|zuruck|offnen|offnungszeiten|nachste[rn]?|hinzufugen|hinzugefugt|verfugbar|personliche|schliessen|spass|strassen|stadtfuhrer|aktivitaten|universitat|wahrend|gegrundet)\b/gi;
    expect(JSON.stringify(de).match(stripped) ?? []).toEqual([]);
  });
});
