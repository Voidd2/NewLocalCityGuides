import { database } from "@/lib/auth-server";
import { guideMember, progressEnabled } from "@/lib/session-server";
import { guideProgress } from "@/lib/guide-progress";
import { privateJson, sameOrigin } from "@/lib/private-response";

export const dynamic = "force-dynamic";

export async function GET() {
  const member = await guideMember();
  if (member instanceof Response) return member;
  if (!progressEnabled) return privateJson({ error: "sync_disabled" }, 503);
  try {
    const db = await database();
    const row = await db.prepare("SELECT routes, revision FROM guide_progress WHERE user_id = ?")
      .bind(member.id).first<{ routes: string; revision: number }>();
    return privateJson({ owner: member.id, revision: row?.revision ?? 0, routes: row ? JSON.parse(row.routes) : [] });
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return privateJson({ error: "forbidden" }, 403);
  const member = await guideMember();
  if (member instanceof Response) return member;
  if (!progressEnabled) return privateJson({ error: "sync_disabled" }, 503);
  if (Number(request.headers.get("content-length")) > 192000) return privateJson({ error: "too_large" }, 413);
  const data = guideProgress.safeParse(await request.json().catch(() => null));
  if (!data.success) return privateJson({ error: "invalid_progress" }, 400);
  const { owner, revision, routes } = data.data;
  if (owner !== member.id) return privateJson({ error: "session_changed" }, 403);
  try {
    const db = await database();
    // Reject stale writes. A second device must merge against the newer revision before retrying.
    const result = revision === 0
      ? await db.prepare("INSERT INTO guide_progress (user_id, revision, routes, updated_at) VALUES (?, 1, ?, ?) ON CONFLICT(user_id) DO NOTHING")
        .bind(member.id, JSON.stringify(routes), Date.now()).run()
      : await db.prepare("UPDATE guide_progress SET revision = revision + 1, routes = ?, updated_at = ? WHERE user_id = ? AND revision = ?")
        .bind(JSON.stringify(routes), Date.now(), member.id, revision).run();
    if (result.meta.changes !== 1) return privateJson({ error: "revision_conflict" }, 409);
    return privateJson({ revision: revision + 1 });
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
}
