import { lookupSession, SESSION_COOKIE } from "./session-lookup";
import { resolveMedia, streamMedia } from "./media-delivery";
import { privateJson } from "./private-response";

// Keep R2's native stream intact. The Next handler handles the same URLs on next dev.
export async function serveFilm(request: Request, env: CloudflareEnv) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return privateJson({ error: "method_not_allowed" }, 405);
  }
  const cookies = (request.headers.get("cookie") ?? "").split(";")
    .map(part => part.trim()).filter(part => part.startsWith(SESSION_COOKIE + "="));
  const token = cookies.length === 1 ? cookies[0].slice(SESSION_COOKIE.length + 1) : undefined;
  try {
    const user = await lookupSession(token, async () => {
      if (!env.CWS_AUTH_DB) throw new Error("auth_database_unavailable");
      return env.CWS_AUTH_DB;
    });
    if (!user) return privateJson({ error: "login_required" }, 401);
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
  const path = new URL(request.url).pathname;
  const match = /^\/api\/premium\/media\/(WELCOME|L\d{3})\/([a-z0-9.-]+)$/.exec(path);
  const file = match && resolveMedia(match[1], match[2]);
  if (!file) return privateJson({ error: "not_found" }, 404);
  try {
    if (env.CWS_MEDIA) return await streamMedia(request, env.CWS_MEDIA, file);
  } catch {
    // Never return storage diagnostics.
  }
  return privateJson({ error: "media_unavailable" }, 503);
}
