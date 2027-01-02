import { isLocationVideoPublished } from "../../data/video-status";
import { sampleLink } from "../../lib/sample-walk";
import { betaEnabled } from "../../lib/beta";

export const trialRegistration = "/login?next=/trial";
export const sampleStory = sampleLink(0, true);

// Avoid a registration round-trip if the film library is switched off.
export function trialEntry(signedIn: boolean) {
  const films = isLocationVideoPublished("WELCOME");
  if (betaEnabled) return {
    films, href: signedIn ? "/dashboard" : trialRegistration,
    label: signedIn ? "nav.dashboard" : "guideGate.trial",
  };
  return {
    films,
    href: films ? (signedIn ? "/trial" : trialRegistration) : sampleStory,
    label: films ? "guideGate.trial" : "pricing.readSample",
  };
}
