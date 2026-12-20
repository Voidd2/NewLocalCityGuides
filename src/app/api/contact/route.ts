import { z } from "zod";
import { database } from "@/lib/auth-server";
import { allowRequest } from "@/lib/newsletter";
import { privateJson, sameOrigin } from "@/lib/private-response";
import { SITE_URL } from "@/lib/seo";

const local = process.env.NODE_ENV === "development";
const schema = z.strictObject({
  locale: z.enum(["nl", "en", "de"]),
  website: z.string().max(512).default(""),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z.string().trim().min(5).max(2000).refine((value) => !value.includes("\0")),
});

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !sameOrigin(request) || (!local && origin !== SITE_URL)) {
    return privateJson({ error: "forbidden" }, 403);
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return privateJson({ error: "invalid_input" }, 415);
  }
  if (Number(request.headers.get("content-length")) > 16_384) return privateJson({ error: "too_large" }, 413);
  const payload = await request.text().catch(() => "");
  if (payload.length > 16_384) return privateJson({ error: "too_large" }, 413);
  let body: unknown;
  try { body = JSON.parse(payload); } catch { return privateJson({ error: "invalid_input" }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return privateJson({ error: "invalid_input" }, 400);
  const { email, locale, message, website } = parsed.data;
  if (website) return privateJson({ ok: true }, 202);
  if (local && !email.toLowerCase().endsWith(".invalid")) return privateJson({ error: "local_only" }, 400);
  if (!local && email.toLowerCase().endsWith(".invalid")) return privateJson({ error: "invalid_input" }, 400);
  try {
    const db = await database();
    const key = local ? "local-contact-preview" : process.env.CWS_NEWSLETTER_SECRET;
    if (!key || (!local && key.length < 32)) throw new Error("unconfigured");
    const client = request.headers.get("cf-connecting-ip") || "unknown";
    if (!await allowRequest(db, key, "contact:" + client)) return privateJson({ error: "rate_limit" }, 429);
    await db.prepare("INSERT INTO contact_messages(id,email,locale,message,received_at) VALUES (?,?,?,?,?)")
      .bind(crypto.randomUUID(), email, locale, message, Date.now()).run();
    return privateJson({ ok: true }, 202);
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}
