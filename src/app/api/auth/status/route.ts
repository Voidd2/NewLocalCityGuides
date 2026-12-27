import { currentUser, publicUser } from "@/lib/session-server";
import { privateJson } from "@/lib/private-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await currentUser();
    return privateJson({ user: user ? await publicUser(user) : null });
  } catch {
    return privateJson({ error: "service_unavailable" }, 503);
  }
}
