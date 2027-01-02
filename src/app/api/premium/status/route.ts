import { currentUser } from "@/lib/session-server";
import { privateJson } from "@/lib/private-response";
import { betaEnabled } from "../../../../lib/beta";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await currentUser();
    const response = privateJson(user ? {
      hasPaid: user.hasPaid, subject: user.email,
      ...(betaEnabled && !user.hasPaid && { betaAccess: true }),
    } : { hasPaid: false });
    // The local build reads the public launch mode without a session or D1.
    response.headers.set("X-CWS-Beta", betaEnabled ? "1" : "0");
    return response;
  } catch {
    return privateJson({ hasPaid: false }, 503);
  }
}
