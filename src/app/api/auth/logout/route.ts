import { cookies } from "next/headers";
import { deleteSession, SESSION_COOKIE, sessionCookie } from "@/lib/auth-server";
import { privateJson, sameOrigin } from "@/lib/private-response";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return privateJson({ error: "forbidden" }, 403);
  const store = await cookies();
  try {
    await deleteSession(store.get(SESSION_COOKIE)?.value);
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  } finally {
    store.set(sessionCookie("", 0));
  }
  return privateJson({ ok: true });
}
