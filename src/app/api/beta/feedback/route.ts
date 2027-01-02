import { z } from "zod";
import { betaEnabled } from "@/lib/beta";
import { database } from "@/lib/auth-server";
import { requireSession } from "@/lib/session-server";
import { privateJson, readPrivateJson, sameOrigin } from "@/lib/private-response";
import { sha256 } from "../../../../lib/session-lookup";
import { filmLengths } from "../../../../data/film-selection";
import { locales } from "../../../../i18n/config";

export const dynamic = "force-dynamic";

const ownerOnly = z.strictObject({ owner: z.string().min(1) });
const withdraw = ownerOnly.transform(data => ({ ...data, action: "withdraw" as const }));
const requestMail = ownerOnly.extend({ locale: z.enum(locales), invite: z.literal(true) })
  .transform(data => ({ ...data, action: "request" as const }));
const review = ownerOnly.extend({
  locale: z.enum(locales),
  id: z.uuidv4(),
  context: z.enum(["dashboard", "account", "film", "walk"]),
  filmId: z.string().refine(id => Object.hasOwn(filmLengths, id)).optional(),
  score: z.number().int().min(1).max(5).optional(),
  message: z.string().max(1000).trim().min(1).optional(),
}).refine(data => (data.score || data.message) && (!data.filmId || data.context === "film"))
  .transform(data => ({ ...data, action: "review" as const }));

const invitationLifetime = 84 * 86_400_000;
type FeedbackDB = Awaited<ReturnType<typeof database>>;

async function inviteStatus(owner: string, db: FeedbackDB, now: number) {
  const found = await db.prepare("SELECT sent_at FROM beta_feedback_invites WHERE user_id = ? AND (expires_at > ? OR sent_at IS NOT NULL)")
    .bind(owner, now).first<{ sent_at: number | null }>();
  return privateJson({ owner, invitation: !found ? "off" : found.sent_at === null ? "requested" : "sent" });
}

// Limit authenticated submissions per account. Withdrawal always stays available.
async function limited(owner: string, db: FeedbackDB, now: number) {
  const interval = 600_000;
  const expires = now - now % interval + interval;
  const bucket = await sha256(`feedback:${expires}:${owner}`);
  const result = await db.prepare(`INSERT INTO auth_attempts(bucket, attempts, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(bucket) DO UPDATE SET attempts = attempts + 1 WHERE attempts < 10`)
    .bind(bucket, expires).run();
  if (result.meta.changes) return null;
  const response = privateJson({ error: "too_many_attempts" }, 429);
  response.headers.set("Retry-After", String(Math.ceil((expires - now) / 1000)));
  return response;
}

async function handle(request: Request) {
  if (!betaEnabled) return privateJson({ error: "unavailable" }, 404);
  if (!sameOrigin(request) || (request.method !== "GET" && !request.headers.has("origin"))) {
    return privateJson({ error: "forbidden" }, 403);
  }
  const member = await requireSession();
  if (member instanceof Response) return member;
  const now = Date.now();
  try {
    if (request.method === "GET") return await inviteStatus(member.id, await database(), now);
    const body = await readPrivateJson(request, request.method === "POST" ? 6144 : 512);
    if (body instanceof Response) return body;
    const schema = request.method === "DELETE" ? withdraw : request.method === "PUT" ? requestMail : review;
    const parsed = schema.safeParse(body);
    if (!parsed.success) return privateJson({ error: "invalid_input" }, 400);
    const data = parsed.data;
    if (data.owner !== member.id) return privateJson({ error: "account_changed" }, 403);

    const db = await database();
    if (data.action === "withdraw") {
      await db.prepare("DELETE FROM beta_feedback_invites WHERE user_id = ? AND sent_at IS NULL")
        .bind(member.id).run();
      return await inviteStatus(member.id, db, now);
    }
    const limit = await limited(member.id, db, now);
    if (limit) return limit;
    if (data.action === "request") {
      // Repeating a request cannot extend an outstanding invitation or requeue sent mail.
      await db.prepare(`INSERT INTO beta_feedback_invites(user_id, locale, requested_at, expires_at)
        VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET locale=excluded.locale,
        requested_at=excluded.requested_at, expires_at=excluded.expires_at
        WHERE sent_at IS NULL AND expires_at <= excluded.requested_at`)
        .bind(member.id, data.locale, now, now + invitationLifetime).run();
      return await inviteStatus(member.id, db, now);
    }
    // The browser keeps this random submission ID for network retries only.
    const id = await sha256(`beta-review:${member.id}:${data.id}`);
    await db.prepare(`INSERT INTO beta_feedback(id, locale, context, film_id, score, message, received_at)
      VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`)
      .bind(id, data.locale, data.context, data.filmId ?? null, data.score ?? null, data.message ?? null, now).run();
    return privateJson({ owner: member.id, ok: true }, 202);
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
