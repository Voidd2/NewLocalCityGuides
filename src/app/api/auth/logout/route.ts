import { cookies } from "next/headers";
import { deleteSession, SESSION_COOKIE, sessionCookie } from "@/lib/auth-server";
import { privateJson, sameOrigin } from "@/lib/private-response";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return privateJson({ error: "forbidden" }, 403);
  try {
    const store = await cookies();
    await deleteSession(store.get(SESSION_COOKIE)?.value);
    store.set(sessionCookie("", 0));
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
  return privateJson({ ok: true });
}
