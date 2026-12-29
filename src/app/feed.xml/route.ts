import { blogPosts } from "../../data/seo-content";
import { asLocale, blogFeedPath, localizedUrl, SITE_NAME, SITE_URL } from "../../lib/seo";

const escapeXml = (value: string) => value.replace(/[<>&'\"]/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", "\"": "&quot;" })[character]!);

const channels = {
  nl: { language: "nl-NL", description: "Lokale verhalen en praktische tips voor een bezoek aan Leiden." },
  en: { language: "en-GB", description: "Local stories and practical tips for a visit to Leiden." },
  de: { language: "de-DE", description: "Geschichten aus Leiden und praktische Tipps für deinen Besuch." },
};

export function GET(request: Request) {
  const locale = asLocale(new URL(request.url).searchParams.get("lang") ?? "");
  const channel = channels[locale];
  const blog = localizedUrl(locale, "/blog");
  const posts = [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const items = posts.map((post) => `
    <item>
      <title>${escapeXml(post.title[locale])}</title>
      <link>${blog}/${post.slug}</link>
      <guid isPermaLink="true">${blog}/${post.slug}</guid>
      <description>${escapeXml(post.description[locale])}</description>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
    <title>${SITE_NAME} Blog</title>
    <link>${blog}</link>
    <atom:link href="${SITE_URL}${blogFeedPath(locale)}" rel="self" type="application/rss+xml" />
    <description>${channel.description}</description>
    <language>${channel.language}</language>${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
