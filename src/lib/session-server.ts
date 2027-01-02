import "server-only";
import { cookies } from "next/headers";
import {
  authRetryAfter, createSession, registerWithSession, getUserFromSession, sessionCookie, SESSION_COOKIE,
  readAccountLanguage, verifyCredentials, replacePassword, deleteAccount, type AuthUser,
} from "./auth-server";
import { isLocale, type Locale } from "../i18n/config";
import { privateJson, readPrivateJson, validCredentials } from "./private-response";

export const progressEnabled = process.env.NODE_ENV === "development" || process.env.CWS_PROGRESS_SYNC === "enabled";

export async function publicUser(user: AuthUser, selected?: Locale) {
  const language = selected ?? await readAccountLanguage(user.id);
  return { id: user.id, email: user.email, name: user.name, hasPaid: user.hasPaid, city: "leiden", progressEnabled, language };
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

export function limited(retryAfter: number) {
  const response = privateJson({ error: "too_many_attempts", retryAfter }, 429);
  response.headers.set("Retry-After", String(retryAfter));
  return response;
}

// An open session on a shared phone is not enough to take over or remove an account.
// Password checks share the sign-in counters, so this is no way around that limit.
export async function manageAccount(request: Request, action: "password" | "delete") {
  const body = await readPrivateJson(request);
  if (body instanceof Response) return body;
  const member = await requireSession();
  if (member instanceof Response) return member;
  const { owner, password, newPassword } = (body ?? {}) as Record<string, unknown>;
  if (owner !== member.id) return privateJson({ error: "account_changed" }, 403);
  if (typeof password !== "string" || !password || password.length > 1024) return privateJson({ error: "invalid_input" }, 400);
  if (action === "password" && (typeof newPassword !== "string" || newPassword.length < 10 || newPassword.length > 1024)) {
    return privateJson({ error: "invalid_password" }, 400);
  }
  try {
    const retryAfter = await authRetryAfter(request, "login", member.email);
    if (retryAfter) return limited(retryAfter);
    const verified = await verifyCredentials(member.email, password);
    if (verified?.id !== member.id) return privateJson({ error: "invalid_credentials" }, 403);
    const store = await cookies();
    if (action === "password") {
      store.set(sessionCookie(await replacePassword(member.id, newPassword as string)));
      return privateJson({ user: await publicUser(member) });
    }
    await deleteAccount(member.id);
    store.set(sessionCookie("", 0));
    return privateJson({ ok: true });
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
}

export async function authenticate(request: Request, mode: "login" | "register") {
  const body = await readPrivateJson(request);
  if (body instanceof Response) return body;
  const credentials = validCredentials(body, mode);
  if (!credentials) return privateJson({ error: "invalid_input" }, 400);
  const selected = mode === "register" && body && typeof body === "object" && "language" in body && isLocale(body.language)
    ? body.language : undefined;
  if (mode === "register" && !selected) return privateJson({ error: "invalid_language" }, 400);
  try {
    const retryAfter = await authRetryAfter(request, mode, credentials.email);
    if (retryAfter) return limited(retryAfter);
    const store = await cookies();
    const previous = store.get(SESSION_COOKIE)?.value;
    if (selected) {
      const { user, token } = await registerWithSession(credentials, selected, previous);
      store.set(sessionCookie(token));
      return privateJson({ user: await publicUser(user, selected) }, 201);
    }
    const user = await verifyCredentials(credentials.email, credentials.password);
    if (!user) return privateJson({ error: "invalid_credentials" }, 401);
    store.set(sessionCookie(await createSession(user.id, previous)));
    return privateJson({ user: await publicUser(user) });
  } catch (error) {
    if (error instanceof Error && error.message === "email_exists") return privateJson({ error: "email_exists" }, 409);
    return privateJson({ error: "service_unavailable" }, 503);
  }
}
