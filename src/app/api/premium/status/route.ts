import { currentUser } from "@/lib/session-server";
import { privateJson } from "@/lib/private-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await currentUser();
    return privateJson(user ? { hasPaid: user.hasPaid, subject: user.email } : { hasPaid: false });
  } catch {
    return privateJson({ hasPaid: false }, 503);
  }
}
