import app from "./.open-next/worker.js";
import { purgeNewsletter } from "./src/lib/newsletter.ts";
import { purgeBetaFeedback } from "./src/lib/beta-retention.ts";
import { serveFilm } from "./src/lib/media-worker.ts";
import { busDepartures } from "./src/lib/bus-feed.ts";
import { publicDocument } from "./src/lib/public-documents.ts";
import documents from "./.next/cws-documents.json";
import beta from "./.next/cws-beta.json";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.citywalkstories.com" ||
        (url.hostname === "citywalkstories.com" && url.protocol === "http:")) {
      url.protocol = "https:";
      url.hostname = "citywalkstories.com";
      url.port = "";
      return Response.redirect(url, 308);
    }
    if (url.pathname.startsWith("/api/premium/media/")) return serveFilm(request, env, beta.enabled === true);
    if (url.pathname === "/api/bus-departures") return busDepartures(request, caches.default);
    if (env.ASSETS) {
      const document = await publicDocument(request, url, documents, env.ASSETS);
      if (document) return document;
    }
    return app.fetch(request, env, ctx);
  },
  async scheduled(event, env) {
    // Daily run. Start at day 89 so the normal maximum retention is 90 days.
    const now = event.scheduledTime;
    const db = env.CWS_AUTH_DB;
    await db.batch([
      db.prepare("DELETE FROM contact_messages WHERE received_at <= ?").bind(now - 89 * 86_400_000),
      db.prepare("DELETE FROM auth_attempts WHERE expires_at <= ?").bind(now),
      db.prepare("DELETE FROM newsletter_rate WHERE expires_at <= ?").bind(now),
    ]);
    await purgeNewsletter(env.CWS_NEWSLETTER_DB ?? db, now);
    await purgeBetaFeedback(db, now, beta.enabled === true);
  },
};

export default worker;
