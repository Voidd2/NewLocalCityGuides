import { locations } from "../data/locations";
import { getRoutePlaceById } from "./route-places";
import { calculateWalk, type WalkOptions } from "./calculate-walk";
import type { WalkingNetwork } from "./walking-network";

export { pace, fishStopOpen, type VisitOffer } from "./calculate-walk";

// One circuit, in walking order on the Leiden street network. Rotate it at the
// visitor's first stop so starting elsewhere doesn't change the sights.
export const leidenCircuit = [
  "L023", // De Waag
  "L002", // Vismarkt
  "L001", // De Burcht
  "L019", // Hooglandse Kerk
  "L003", // Koornbrug
  "L031", // Young Rembrandt Studio
  "L006", // Pieterskerk
  "L010", // Hortus botanicus
  "L039", // Rapenburg
  "L016", // Molen De Put
  "L017", // Morspoort
  "L015", // Molen De Valk
  "L024", // Museum De Lakenhal
];
// The Waag, castle and covered bridge anchor the short city-centre walk.
export const shortWalkPicks = ["L023", "L001", "L003"];
export const familyPicks = [
  "L001",
  "L002",
  "L003",
  "L010",
  "L015",
  "L016",
  "L017",
  "L018",
  "L019",
  "L022",
  "L023",
  "L029",
  "L031",
  "L035",
  "L036",
  "L041",
];

export const criteria = { leidenCircuit, shortWalkPicks, familyPicks };

export function planWalk(graph: WalkingNetwork, options: WalkOptions) {
  return calculateWalk(graph, options, { locations, getRoutePlaceById, criteria });
}
