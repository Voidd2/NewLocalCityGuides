import { SESSION_COOKIE } from "./session-lookup";
import { defaultLocale, locales } from "../i18n/config";

type Files = Record<string, string>;
type Assets = { fetch: (request: Request) => Promise<Response> };

// Keep personalized pages, Next's router protocol and API requests on OpenNext.
// The manifest also includes the four noindex, client-only account shells.
export async function publicDocument(request: Request, url: URL, files: Files, assets: Assets) {
  const { pathname } = url;
  const { headers, method } = request;
  if ((method !== "GET" && method !== "HEAD") || headers.has("authorization") ||
      headers.has("rsc") || headers.has("next-router-state-tree") ||
      headers.has("next-router-prefetch") || headers.has("next-router-segment-prefetch") ||
      headers.has("next-action") || headers.get("accept")?.includes("text/x-component") ||
      url.searchParams.has("_rsc")) return null;

  const cookies = headers.get("cookie") ?? "";
  if (pathname === "/") {
    const saved = cookies.match(/(?:^|;\s*)NEXT_LOCALE=(nl|en|de)(?:;|$)/)?.[1];
    const requested = (headers.get("accept-language") ?? "").split(",").map(value => {
      const [tag, q = "1"] = value.trim().toLowerCase().split(";q=");
      return { tag: tag.split("-")[0], weight: Number(q) };
    }).filter(({ weight }) => weight > 0).sort((a, b) => b.weight - a.weight);
    const locale = saved ?? requested.find(({ tag }) => locales.some(l => l === tag))?.tag ?? defaultLocale;
    return new Response(null, { status: 307, headers: {
      Location: "/" + locale + url.search, Vary: "Cookie, Accept-Language", "Cache-Control": "private, no-store",
    } });
  }
  if (!Object.hasOwn(files, pathname)) return null;
  const mime = files[pathname];
  const clientShell = /^\/(nl|en|de)\/(login|trial|account|dashboard)$/.test(pathname);
  if (!clientShell && mime === "text/html" && cookies.includes(SESSION_COOKIE + "=")) return null;

  // The binding fetches a deployment asset. Never forward visitor cookies or headers.
  const resource = new URL("/_next/static/cws-public" + pathname + ".body", url);
  const file = await assets.fetch(new Request(resource, { method }));
  if (file.status !== 200) return null;
  const response = new Response(method === "HEAD" ? null : file.body, {
    headers: {
      "Content-Type": mime + "; charset=utf-8",
      "Cache-Control": clientShell ? "private, no-store" : "private, max-age=0, must-revalidate",
      "Content-Security-Policy": "base-uri 'self'; frame-ancestors 'none'; form-action 'self'; object-src 'none'",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=(self)",
      Vary: "Cookie, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-CWS-Document": "static",
    },
  });
  if (clientShell) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  const locale = pathname.split("/")[1];
  if (mime === "text/html" && !cookies.split(";").some(part => part.trim() === "NEXT_LOCALE=" + locale)) {
    response.headers.append("Set-Cookie", "NEXT_LOCALE=" + locale + "; Path=/; SameSite=Lax");
  }
  return response;
}
