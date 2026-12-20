import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { privateJson, sameOrigin } from "./private-response";
import type { MailerLite } from "./newsletter-provider";
import type { D1Database } from "./newsletter";

const local = process.env.NODE_ENV === "development";
const env = process.env;

export async function newsletterContext(request: Request) {
  if (local && !["localhost", "127.0.0.1", "[::1]"].includes(new URL(request.url).hostname)) {
    throw new Error("local_only");
  }
  const secret = local ? "local-newsletter-preview" : env.CWS_NEWSLETTER_SECRET;
  if (!secret || (!local && secret.length < 32)) throw new Error("newsletter_unconfigured");
  const { env: bindings } = await getCloudflareContext({ async: true });
  const db: D1Database | undefined = (bindings as CloudflareEnv & { CWS_NEWSLETTER_DB?: D1Database }).CWS_NEWSLETTER_DB ?? bindings.CWS_AUTH_DB;
  if (!db) throw new Error("newsletter_storage_missing");
  return { db, secret, local };
}

export function signupsEnabled(request: Request) {
  const origin = env.CWS_NEWSLETTER_ORIGIN;
  return local || (env.CWS_NEWSLETTER_ENABLED === "1" && origin?.startsWith("https://")
    && request.headers.get("origin") === origin && new URL(origin).origin === origin);
}

export function mailerLiteSignupsEnabled() {
  return !local && env.CWS_NEWSLETTER_ENABLED === "1" && env.CWS_NEWSLETTER_SYNC === "mailerlite-single";
}

export function mailerLiteConfig(): MailerLite | undefined {
  const key = env.MAILERLITE_API_KEY;
  const webhookSecret = env.MAILERLITE_WEBHOOK_SECRET;
  const groups = {
    nl: env.MAILERLITE_GROUP_ID_NL ?? "", en: env.MAILERLITE_GROUP_ID_EN ?? "", de: env.MAILERLITE_GROUP_ID_DE ?? "",
  };
  const future = {
    nl: env.MAILERLITE_FUTURE_GROUP_ID_NL ?? "", en: env.MAILERLITE_FUTURE_GROUP_ID_EN ?? "",
    de: env.MAILERLITE_FUTURE_GROUP_ID_DE ?? "",
  };
  const useFuture = Object.values(future).some(Boolean);
  const ids = [...Object.values(groups), ...(useFuture ? Object.values(future) : [])];
  if (local || !key || !webhookSecret || !ids.every(id => /^\d+$/.test(id)) || new Set(ids).size !== ids.length) return;
  return { key, groups, future: useFuture ? future : undefined };
}

export async function newsletterBody(request: Request) {
  if (!request.headers.get("origin") || !sameOrigin(request)) return privateJson({ error: "forbidden" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return privateJson({ error: "invalid_input" }, 415);
  }
  if (Number(request.headers.get("content-length")) > 2048) return privateJson({ error: "too_large" }, 413);
  const raw = await request.text().catch(() => "");
  if (raw.length > 2048) return privateJson({ error: "too_large" }, 413);
  try { return JSON.parse(raw) as unknown; } catch { return privateJson({ error: "invalid_input" }, 400); }
}

export function unavailable() {
  return privateJson({ error: "unavailable" }, 503);
}
