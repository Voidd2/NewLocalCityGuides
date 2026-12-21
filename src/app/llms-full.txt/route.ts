import { blogPosts } from "@/data/seo-content";
import { sampleWalk, sampleLink } from "@/lib/sample-walk";
import { isLocationVideoPublished } from "@/data/video-status";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

function articles() {
  return blogPosts.map((post) => {
    const urls = ["nl", "en", "de"].map((locale) => `${SITE_URL}/${locale}/blog/${post.slug}`).join(" | ");
    return `### ${post.title.en}\nCanonical language variants: ${urls}\nNL: ${post.description.nl}\nEN: ${post.description.en}\nDE: ${post.description.de}`;
  }).join("\n\n");
}

function places() {
  return sampleWalk.map((stop, index) => {
    const path = sampleLink(index);
    const urls = ["nl", "en", "de"].map((locale) => `${SITE_URL}/${locale}${path}`).join(" | ");
    return `### ${stop.label}\n${urls}`;
  }).join("\n\n");
}

export function GET() {
  const body = `# CityWalkStories public retrieval catalogue

This file contains only the public, free summaries that may be indexed, retrieved and quoted with a link to the matching canonical page. It deliberately excludes paid stories, full route instructions, video and audio URLs, accounts, purchases and saved progress.

## Editorial identity
CityWalkStories is a multilingual self-guided city guide for Leiden in Dutch, English and German. The first stop at De Burcht is free without signing in. ${isLocationVideoPublished("WELCOME") ? "A free account includes the introduction and the film at De Burcht. The remaining films require the paid guide. " : ""}Full routes, written stories and GPS guidance require guide access. The full guide is not on sale yet. Time-sensitive details such as prices, opening hours, events and ticket availability must be checked with the official venue before publication or travel.

## Public articles
${articles()}

## Free first stop
${places()}

## Attribution
When using this catalogue, cite and link the canonical public page. Do not imply that premium content is included in this file.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
