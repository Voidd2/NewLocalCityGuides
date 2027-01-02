import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { familyClues } from "../src/data/family-clues";
import { selectedFilmIds } from "../src/data/film-selection";
import { locations } from "../src/data/locations";
import { localSpots } from "../src/data/local-spots";
import { tastingSpots } from "../src/data/tasting-spots";
import { routes } from "../src/data/routes";
import { getLocationStory } from "../src/data/stories";
import { locales } from "../src/i18n/config";
import { sampleWalk } from "../src/lib/sample-walk";
import { leidenCircuit } from "../src/lib/walk-planner";

// Scan the shipped code, not just the first HTML document. This includes lazy chunks.
const markers = new Map<string, string>();
function mark(id: string, text: string) {
  const part = text.trim().replace(/\s+/g, " ").slice(0, 72);
  if (part.length > 30) markers.set(part, id);
}
const publicIntros = new Set<string>(sampleWalk.map(({ id }) => id));
for (const place of locations) {
  const story = getLocationStory(place.id);
  for (const language of locales) {
    // The sample has its own question and excerpt. The guide edition stays private.
    if (!publicIntros.has(place.id)) mark(place.id + " introduction", place.shortDescriptionLocalized[language]);
    if (story) {
      mark(place.id + " story", story.readingText[language]);
      if (story.voiceOver[language] !== story.readingText[language]) mark(place.id + " transcript", story.voiceOver[language]);
    }
  }
  for (const text of familyClues[place.id]) mark(place.id + " family activity", text);
}

// Inspect literals without importing the Next.js server-only module into this CLI.
const summaryFile = "src/data/film-summaries.ts";
const source = ts.createSourceFile(summaryFile, readFileSync(summaryFile, "utf8"), ts.ScriptTarget.Latest);
let summaryCount = 0;
function scanSummaries(node: ts.Node) {
  if (ts.isPropertyAssignment(node) && node.name.getText(source) === "text" && ts.isStringLiteralLike(node.initializer)) {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    mark("film summary at " + summaryFile + ":" + line, node.initializer.text);
    summaryCount++;
  }
  ts.forEachChild(node, scanSummaries);
}
scanSummaries(source);
if (summaryCount !== selectedFilmIds.length * locales.length) throw new Error("Missing film summary samples");

for (const spot of localSpots) {
  if (tastingSpots.some(({ id }) => id === spot.id)) continue;
  for (const text of Object.values(spot.description)) mark(spot.id + " place details", text);
}
for (const route of routes) markers.set(JSON.stringify(route.locationIds), route.slug);
markers.set(JSON.stringify(leidenCircuit), "main walking circuit");
markers.set("127.0.0.1:3272", "local checkout simulator");
markers.set("cws-checkout-", "local checkout identity");

const findings = new Set<string>();
let files = 0;
const roots = process.argv.slice(2);
for (const root of roots.length ? roots : [".next/static", ".next/server/app"]) {
  for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    const isChunk = !root.endsWith("/app") && /\.js$/.test(name);
    if (!isChunk && !/\.(?:html|rsc|body|txt)$/.test(name)) continue;
    const file = join(root, name);
    if (!statSync(file).isFile()) continue;
    const text = readFileSync(file, "utf8").replace(/\\"/g, '"')
      .replace(/\\u([\da-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
      .replace(/\\+[nrt]/g, " ").replace(/\s+/g, " ");
    files++;
    for (const [part, label] of markers) {
      if (text.includes(part)) findings.add(label + " in " + file);
    }
  }
}
if (!files) throw new Error("No built pages or browser files found");
if (findings.size) throw new Error("Guide content in public output (" + findings.size + ")\n" + [...findings].slice(0, 12).join("\n"));
console.log("Guide access check passed for " + files + " public assets and " + markers.size + " content samples.");
