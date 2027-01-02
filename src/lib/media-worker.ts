import { lookupSession, SESSION_COOKIE } from "./session-lookup";
import { mayStreamFilm, resolveMedia, streamMedia } from "./media-delivery";
import { privateJson } from "./private-response";
import { betaEnabled, guideAvailable } from "./beta";

// Keep R2's native stream intact. The Next handler handles the same URLs on next dev.
export async function serveFilm(request: Request, env: CloudflareEnv, beta = betaEnabled) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return privateJson({ error: "method_not_allowed" }, 405);
  }
  const cookies = (request.headers.get("cookie") ?? "").split(";")
    .map(part => part.trim()).filter(part => part.startsWith(SESSION_COOKIE + "="));
  const token = cookies.length === 1 ? cookies[0].slice(SESSION_COOKIE.length + 1) : undefined;
  let account;
  try {
    const user = await lookupSession(token, async () => {
      if (!env.CWS_AUTH_DB) throw new Error("auth_database_unavailable");
      return env.CWS_AUTH_DB;
    });
    if (!user) return privateJson({ error: "login_required" }, 401);
    account = user;
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
  const path = new URL(request.url).pathname;
  const match = /^\/api\/premium\/media\/(WELCOME|L\d{3})\/([a-z0-9.-]+)$/.exec(path);
  const file = match && resolveMedia(match[1], match[2], beta);
  if (!match || !file) return privateJson({ error: "not_found" }, 404);
  try {
    const fullGuide = guideAvailable(account.has_paid === 1, beta);
    if (!await mayStreamFilm(env.CWS_AUTH_DB, account.id, match[1], fullGuide))
      return privateJson({ error: "access_required" }, 403);
    if (env.CWS_MEDIA) return await streamMedia(request, env.CWS_MEDIA, file);
  } catch {
    // Never return storage diagnostics.
  }
  return privateJson({ error: "media_unavailable" }, 503);
}
