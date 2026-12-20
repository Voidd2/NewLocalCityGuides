// Standalone public tour. The member route definitions never enter this module.
export const sampleWalk = [
  { id: "L001", key: "de-burcht", label: "De Burcht", answer: 1 },
  { id: "L002", key: "vismarkt", label: "Vismarkt", answer: 2 },
  { id: "L003", key: "koornbrug", label: "Koornbrug", answer: 0 },
] as const;

export function sampleView(search: string) {
  const query = new URLSearchParams(search);
  const index = sampleWalk.findIndex((s) => s.key === query.get("stop"));
  if (query.has("stop") && index < 0) return { index: 0, reading: false };
  return { index: Math.max(index, 0), reading: query.get("view") === "story" };
}

export function sampleLink(index: number, reading = false) {
  const stop = sampleWalk[index];
  if (!stop) return "/sample";
  const search = new URLSearchParams();
  if (index > 0) search.set("stop", stop.key);
  if (reading) search.set("view", "story");
  return "/sample" + (search.size ? "?" + search.toString() : "");
}
