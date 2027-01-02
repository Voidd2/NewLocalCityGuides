import { blogPosts } from "../../data/seo-content";
import { sampleWalk, sampleLink } from "../../lib/sample-walk";
import { leidenTrial } from "../../data/city-pages";
import { SITE_URL } from "../../lib/seo";
import { betaEnabled } from "../../lib/beta";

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

This file contains only the public, free summaries that may be indexed, retrieved and quoted with a link to the matching canonical page. It deliberately excludes ${betaEnabled ? "account-only stories" : "paid stories"}, full route instructions, video and audio URLs, accounts, purchases and saved progress.

## Editorial identity
CityWalkStories is a multilingual self-guided city guide for Leiden in Dutch, English and German. An excerpt about De Burcht is available without signing in. ${leidenTrial.offer.en} Visitors can choose their stop or use location to find the nearest one. They may also watch from home.${betaEnabled ? "" : " The full guide is not on sale yet."} Time-sensitive details such as prices, opening hours, events and ticket availability must be checked with the official venue before publication or travel.

## Public articles
${articles()}

## Public reading sample
${places()}

## Attribution
When using this catalogue, cite and link the canonical public page. Do not imply that ${betaEnabled ? "account-only content" : "premium content"} is included in this file.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
