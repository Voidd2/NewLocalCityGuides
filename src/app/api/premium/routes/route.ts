import { routes } from "@/data/routes";
import { requireGuideAccess } from "@/lib/session-server";
import { privateJson } from "@/lib/private-response";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireGuideAccess();
  if (denied) return denied;
  return privateJson({ routes, reviewsEnabled: Boolean(process.env.REVIEW_WEBHOOK_URL) });
}
