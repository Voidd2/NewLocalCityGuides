import { getLocationById } from "@/data/locations";
import { getLocationStory } from "@/data/stories";
import { requireGuideAccess } from "@/lib/session-server";
import { privateJson } from "@/lib/private-response";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireGuideAccess();
  if (denied) return denied;

  const { id } = await params;
  const place = getLocationById(id);
  if (!place) return privateJson({ error: "not_found" }, 404);
  const query = new URL(request.url).searchParams;
  const locale = query.get("locale");
  if (locale !== "nl" && locale !== "en" && locale !== "de") return privateJson({ error: "invalid_locale" }, 400);
  const story = getLocationStory(id);
  if (!story) return privateJson({ error: "story_unavailable" }, 404);
  if (query.get("kind") === "transcript") {
    if (place.audioGuide?.language !== locale) return privateJson({ error: "not_found" }, 404);
    return privateJson({ voiceOver: story.voiceOver[locale] });
  }
  return privateJson({ readingText: story.readingText[locale] });
}
