import { database } from "@/lib/auth-server";
import { currentUser, progressEnabled } from "@/lib/session-server";
import { guideAvailable } from "../../../../lib/beta";
import { privateJson, sameOrigin } from "@/lib/private-response";
import { validPreferences, withPreviousVisits, type Preference, type Preferences } from "@/lib/walk-preferences";

export const dynamic = "force-dynamic";
async function respond(request: Request, write: boolean) {
  if (!sameOrigin(request)) return privateJson({ error: "forbidden" }, 403);
  try {
    const user = await currentUser();
    if (!user) return privateJson({ error: "login_required" }, 401);
    if (!progressEnabled) return privateJson({ error: "sync_disabled" }, 503);
    const db = await database();
    if (write) {
      if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
        return privateJson({ error: "invalid_input" }, 415);
      if (Number(request.headers.get("content-length")) > 8192) return privateJson({ error: "too_large" }, 413);
      const data = await request.json().catch(() => null);
      if (
        !data ||
        typeof data !== "object" ||
        Object.keys(data).some((k) => k !== "owner" && k !== "changes") ||
        !validPreferences(data.changes)
      )
        return privateJson({ error: "invalid_input" }, 400);
      if (data.owner !== user.id) return privateJson({ error: "session_changed" }, 403);
      const updates = Object.entries(data.changes as Preferences).map(([id, value]) =>
        db
          .prepare(
            "INSERT INTO walk_preferences (user_id,place_id,choice) VALUES (?,?,?) ON CONFLICT(user_id,place_id) DO UPDATE SET choice=excluded.choice",
          )
          .bind(user.id, id, value),
      );
      if (updates.length) await db.batch(updates);
    }
    const rows = await db
      .prepare("SELECT place_id,choice FROM walk_preferences WHERE user_id = ?")
      .bind(user.id)
      .all<{ place_id: string; choice: Preference }>();
    const entries: Preferences = Object.fromEntries(
      rows.results.map((r: { place_id: string; choice: Preference }) => [r.place_id, r.choice]),
    );
    const old = guideAvailable(user.hasPaid)
      ? await db
          .prepare("SELECT routes FROM guide_progress WHERE user_id=?")
          .bind(user.id)
          .first<{ routes: string }>()
      : null;
    const previous = old
      ? JSON.parse(old.routes).flatMap((route: { arrivedLocationIds: string[] }) => route.arrivedLocationIds)
      : [];
    return privateJson({ owner: user.id, preferences: withPreviousVisits(entries, previous) });
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
}
export function GET(request: Request) {
  return respond(request, false);
}
export function PUT(request: Request) {
  return respond(request, true);
}
