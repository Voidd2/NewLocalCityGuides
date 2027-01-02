import { getFilmSummary } from "@/data/film-summaries";
import { database } from "@/lib/auth-server";
import { mayStreamFilm, resolveMedia } from "@/lib/media-delivery";
import { privateJson } from "@/lib/private-response";
import { requireSession } from "@/lib/session-server";
import { guideAvailable } from "../../../../../lib/beta";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await requireSession();
  if (member instanceof Response) return member;
  const { id } = await params;
  const locale = new URL(request.url).searchParams.get("locale");
  if (locale !== "nl" && locale !== "en" && locale !== "de") return privateJson({ error: "invalid_locale" }, 400);
  const summary = getFilmSummary(id, locale);
  if (!summary || !resolveMedia(id, "video.mp4")) return privateJson({ error: "not_found" }, 404);
  try {
    if (!await mayStreamFilm(await database(), member.id, id, guideAvailable(member.hasPaid))) {
      return privateJson({ error: "access_required" }, 403);
    }
    return privateJson({ owner: member.id, ...summary });
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}
