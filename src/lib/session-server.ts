import "server-only";
import { cookies } from "next/headers";
import {
  authRetryAfter, createSession, createUser, getUserFromSession, sessionCookie, SESSION_COOKIE,
  verifyCredentials, type AuthUser,
} from "./auth-server";
import { privateJson, sameOrigin, validCredentials } from "./private-response";

export const progressEnabled = process.env.NODE_ENV === "development" || process.env.CWS_PROGRESS_SYNC === "enabled";

export function publicUser(user: AuthUser) {
  return { id: user.id, email: user.email, name: user.name, hasPaid: user.hasPaid, city: "leiden", progressEnabled };
}

export async function currentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return getUserFromSession(token);
}

export async function requireSession() {
  try {
    const user = await currentUser();
    return user ?? privateJson({ error: "login_required" }, 401);
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
}

export async function guideMember() {
  const member = await requireSession();
  if (member instanceof Response) return member;
  if (!member.hasPaid) return privateJson({ error: "access_required" }, 403);
  return member;
}

export async function requireGuideAccess() {
  const member = await guideMember();
  return member instanceof Response ? member : null;
}

export async function authenticate(request: Request, mode: "login" | "register") {
  if (!sameOrigin(request)) return privateJson({ error: "forbidden" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return privateJson({ error: "invalid_input" }, 415);
  }
  if (Number(request.headers.get("content-length")) > 8192) return privateJson({ error: "invalid_input" }, 413);
  const credentials = validCredentials(await request.json().catch(() => null), mode);
  if (!credentials) return privateJson({ error: "invalid_input" }, 400);
  try {
    const retryAfter = await authRetryAfter(request, mode, credentials.email);
    if (retryAfter) {
      const response = privateJson({ error: "too_many_attempts", retryAfter }, 429);
      response.headers.set("Retry-After", String(retryAfter));
      return response;
    }
    const user = mode === "register"
      ? await createUser(credentials)
      : await verifyCredentials(credentials.email, credentials.password);
    if (!user) return privateJson({ error: "invalid_credentials" }, 401);
    (await cookies()).set(sessionCookie(await createSession(user.id)));
    return privateJson({ user: publicUser(user) }, mode === "register" ? 201 : 200);
  } catch (error) {
    if (error instanceof Error && error.message === "email_exists") return privateJson({ error: "email_exists" }, 409);
    return privateJson({ error: "service_unavailable" }, 503);
  }
}
