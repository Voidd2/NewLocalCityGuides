import { isFreshFix, oneTimePosition, MAX_GUIDE_ACCURACY } from "../../lib/guide-navigation";
import { nearestTrialStop, type TrialStop } from "../../lib/trial-nearest";
import type { WalkingNetwork } from "../../lib/walking-network";

// The browser's geolocation timeout does not include waiting for permission.
// Neither a pending prompt nor a slow map download should block manual arrival.
export async function findTrialStop(
  stops: TrialStop[],
  locate: () => Geolocation | undefined,
  network: () => Promise<WalkingNetwork>,
  signal: AbortSignal,
) {
  const position = await oneTimePosition(locate, signal);
  if (!position || signal.aborted) return;
  const { coords, timestamp } = position;
  const origin = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy, timestamp };
  if (!isFreshFix(origin) || origin.accuracy > MAX_GUIDE_ACCURACY) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const graph = await Promise.race([
      network().catch(() => undefined),
      new Promise<undefined>(resolve => { timer = setTimeout(() => resolve(undefined), 3500); }),
    ]);
    if (!signal.aborted && isFreshFix(origin)) return nearestTrialStop(stops, origin, graph);
  } finally { clearTimeout(timer); }
}
