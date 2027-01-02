import { leidenTrial } from "../../data/city-pages";
import { SITE_URL } from "../../lib/seo";
import { blogPosts } from "../../data/seo-content";
import { betaEnabled } from "../../lib/beta";

export const dynamic = "force-static";

export function GET() {
  const articles = blogPosts
    .map((post) => `- ${SITE_URL}/de/blog/${post.slug} — ${post.title.de}\n  - English: ${SITE_URL}/en/blog/${post.slug}\n  - Nederlands: ${SITE_URL}/nl/blog/${post.slug}`)
    .join("\n");
  const body = `# CityWalkStories

> Multilingual self-guided city guide for Leiden, the Netherlands. Public pages provide practical travel planning and concise local context. An excerpt about De Burcht is available without signing in. ${leidenTrial.offer.en} Visitors can choose their stop or use location to find the nearest one. They may also watch from home.${betaEnabled ? "" : " The full guide is not on sale yet."}

## Primary public pages
- ${SITE_URL}/en/sample — public reading sample about De Burcht and an observation quiz
- ${SITE_URL}/en/leiden — self-guided Leiden walk and ideas for families
- ${SITE_URL}/en/city-guide-leiden — practical Leiden city guide
- ${SITE_URL}/en/leiden-tours — self-guided walking route, ${betaEnabled ? "free beta access" : "free trial details"} and full guide
- ${SITE_URL}/en/leiden/things-to-do — things to do in Leiden
- ${SITE_URL}/en/leiden/schaapsvishandel — Schaapsvishandel family business and market-day information
- ${SITE_URL}/en/blog — travel articles
- ${SITE_URL}/llms-full.txt — expanded public content catalogue for retrieval systems

## Current multilingual travel articles
${articles}

## Languages
- Dutch: ${SITE_URL}/nl/leiden
- English: ${SITE_URL}/en/leiden
- German: ${SITE_URL}/de/leiden

## Access boundary
Public summaries may be indexed and quoted with attribution. Account pages, ${betaEnabled ? "account-only routes" : "purchased routes"}, full location stories, media and saved progress are not public sources. Use the public canonical URL for citations.
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
