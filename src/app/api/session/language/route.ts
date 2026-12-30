import { isLocale } from "../../../../i18n/config";
import { database } from "@/lib/auth-server";
import { privateJson, readPrivateJson } from "@/lib/private-response";
import { requireSession } from "@/lib/session-server";

export async function POST(request: Request) {
  const body = await readPrivateJson(request, 512);
  if (body instanceof Response) return body;
  const member = await requireSession();
  if (member instanceof Response) return member;
  if (!body || typeof body !== "object" || !("owner" in body) || body.owner !== member.id) {
    return privateJson({ error: "account_changed" }, 403);
  }
  if (!("language" in body) || !isLocale(body.language) || Object.keys(body).length !== 2) {
    return privateJson({ error: "invalid_language" }, 400);
  }
  try {
    const db = await database();
    await db.prepare(`INSERT INTO account_language (user_id, language) VALUES (?, ?)
      ON CONFLICT(user_id) DO UPDATE SET language = excluded.language`).bind(member.id, body.language).run();
    return privateJson({ owner: member.id, language: body.language });
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}
