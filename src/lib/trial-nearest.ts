import { haversineMeters, type GeoPoint } from "./route-engine";
import type { WalkingNetwork } from "./walking-network";

export type TrialStop = { id: string; name: string; coords: GeoPoint };
export type TrialChoice = { stop: TrialStop; meters: number; onFoot: boolean };

export function nearestTrialStop(stops: TrialStop[], origin: GeoPoint, graph?: WalkingNetwork) {
  const start = graph?.snap(origin) ?? -1;
  let direct: TrialChoice | undefined;
  let best: TrialChoice | undefined;
  for (const stop of stops) {
    const meters = haversineMeters(origin, stop.coords);
    if (!direct || meters < direct.meters) direct = { stop, meters, onFoot: false };
    if (!graph || start < 0) continue;
    const end = graph.snap(stop.coords);
    if (end < 0) continue;
    const walked = start === end ? meters : graph.distance(start, end)
      + haversineMeters(origin, graph.point(start)) + haversineMeters(stop.coords, graph.point(end));
    if (Number.isFinite(walked) && (!best || walked < best.meters)) {
      best = { stop, meters: walked, onFoot: true };
    }
  }
  return best ?? direct;
}
