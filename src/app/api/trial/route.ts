import { requireSession } from "@/lib/session-server";
import { database } from "@/lib/auth-server";
import { privateJson, readPrivateJson } from "@/lib/private-response";
import { readTrialId, unlockTrial } from "../../../lib/trial-access";
import { resolveMedia } from "../../../lib/media-delivery";
import { guideAvailable } from "../../../lib/beta";
import { locations } from "@/data/locations";

export const dynamic = "force-dynamic";

// No story, itinerary, GPS history or paid route order in the trial response.
const stops = locations.flatMap(({ id, name, coords }) =>
  coords && resolveMedia(id, "video.mp4") ? [{ id, name: id === "L009" ? "Van der Werffpark" : name, coords }] : []
).sort((a, b) => a.name.localeCompare(b.name, "nl"));

export async function GET() {
  const member = await requireSession();
  if (member instanceof Response) return member;
  if (!stops.length || !resolveMedia("WELCOME", "video.mp4")) return privateJson({ error: "unavailable" }, 503);
  try {
    const unlockedId = guideAvailable(member.hasPaid) ? null : await readTrialId(await database(), member.id);
    return privateJson({ owner: member.id, unlockedId, stops });
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  const body = await readPrivateJson(request);
  if (body instanceof Response) return body;
  const member = await requireSession();
  if (member instanceof Response) return member;
  if (!body || typeof body !== "object" || !("owner" in body) || body.owner !== member.id)
    return privateJson({ error: "account_changed" }, 403);
  if (!("id" in body) || !stops.some(stop => stop.id === body.id) || typeof body.id !== "string")
    return privateJson({ error: "invalid_stop" }, 400);
  try {
    // A temporary guide pass must never consume or replace the account's trial.
    const unlockedId = guideAvailable(member.hasPaid) ? body.id : await unlockTrial(await database(), member.id, body.id);
    return privateJson({ unlockedId }, unlockedId === body.id ? 200 : 409);
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}
