import { getCloudflareContext } from "@opennextjs/cloudflare";
import { requireSession } from "@/lib/session-server";
import { privateJson } from "@/lib/private-response";
import { mayStreamFilm, resolveMedia, streamMedia } from "@/lib/media-delivery";
import { betaEnabled, guideAvailable } from "../../../../../../lib/beta";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const member = await requireSession();
  if (member instanceof Response) return member;
  const { id, name } = await params;
  const media = resolveMedia(id, name, betaEnabled);
  if (!media) return privateJson({ error: "not_found" }, 404);

  try {
    const { env } = await getCloudflareContext({ async: true });
    if (!await mayStreamFilm(env.CWS_AUTH_DB, member.id, id, guideAvailable(member.hasPaid)))
      return privateJson({ error: "access_required" }, 403);
    if (env.CWS_MEDIA) return await streamMedia(request, env.CWS_MEDIA, media);
  } catch {
    // Storage details and object identifiers stay private.
  }
  return privateJson({ error: "media_unavailable" }, 503);
}

export const HEAD = GET;
