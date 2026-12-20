import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { familyClues } from "../src/data/family-clues";
import { locations } from "../src/data/locations";
import { localSpots } from "../src/data/local-spots";
import { tastingSpots } from "../src/data/tasting-spots";
import { routes } from "../src/data/routes";
import { getLocationStory } from "../src/data/stories";
import { sampleWalk } from "../src/lib/sample-walk";
import { leidenCircuit } from "../src/lib/walk-planner";

// Scan the shipped code, not just the first HTML document. This includes lazy chunks.
const markers = new Map<string, string>();
function mark(id: string, text: string) {
  const part = text.trim().slice(0, 72);
  if (part.length > 30) markers.set(part, id);
}
const free = new Set<string>(sampleWalk.map(({ id }) => id));
for (const place of locations) {
  if (free.has(place.id)) continue;
  const story = getLocationStory(place.id);
  for (const language of ["nl", "de", "en"] as const) {
    mark(place.id + " introduction", place.shortDescriptionLocalized[language]);
    if (story) {
      mark(place.id + " story", story.readingText[language]);
      mark(place.id + " transcript", story.voiceOver[language]);
    }
  }
  for (const text of familyClues[place.id]) mark(place.id + " family activity", text);
}
for (const spot of localSpots) {
  if (tastingSpots.some(({ id }) => id === spot.id)) continue;
  for (const text of Object.values(spot.description)) mark(spot.id + " place details", text);
}
for (const route of routes) markers.set(JSON.stringify(route.locationIds), route.slug);
markers.set(JSON.stringify(leidenCircuit), "main walking circuit");

const findings = new Set<string>();
let files = 0;
const roots = process.argv.slice(2);
for (const root of roots.length ? roots : [".next/static", ".next/server/app"]) {
  for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    const isChunk = !root.endsWith("/app") && /\.js$/.test(name);
    if (!isChunk && !/\.(?:html|rsc|body|txt)$/.test(name)) continue;
    const file = join(root, name);
    if (!statSync(file).isFile()) continue;
    const text = readFileSync(file, "utf8").replace(/\\"/g, '"').replace(/\\u([\da-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
    files++;
    for (const [part, label] of markers) {
      if (text.includes(part)) findings.add(label + " in " + file);
    }
  }
}
if (!files) throw new Error("No built pages or browser files found");
if (findings.size) throw new Error("Guide content in public output (" + findings.size + ")\n" + [...findings].slice(0, 12).join("\n"));
console.log("Guide access check passed for " + files + " public assets and " + markers.size + " content samples.");
