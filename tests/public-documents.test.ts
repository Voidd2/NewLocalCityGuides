import { describe, expect, it, vi } from "vitest";
import { publicDocument } from "../src/lib/public-documents";

const files = { "/nl/trial": "text/html", "/nl/leiden": "text/html", "/sitemap.xml": "application/xml" };
function serve(path: string, init?: RequestInit, status = 200) {
  const url = new URL(path, "https://citywalkstories.com");
  const fetch = vi.fn(async (request: Request) => new Response(request.method === "HEAD" ? null : "public", {
    status, headers: { "Set-Cookie": "not-ours=1", "X-Robots-Tag": "noindex" },
  }));
  return { fetch, result: publicDocument(new Request(url, init), url, files, { fetch }) };
}

describe("public documents on Cloudflare", () => {
  it("uses only the manifest, with no request data on asset reads", async () => {
    const { fetch, result } = serve("/nl/leiden?ref=city", { headers: { Cookie: "analytics=x" } });
    const response = await result;
    expect(await response?.text()).toBe("public");
    const file = fetch.mock.calls[0][0];
    expect(file.url).toBe("https://citywalkstories.com/_next/static/cws-public/nl/leiden.body");
    expect(file.headers.has("cookie")).toBe(false);
    expect(response?.headers.get("content-type")).toContain("text/html");
    expect(response?.headers.has("x-robots-tag")).toBe(false);
    expect(response?.headers.get("set-cookie")).toMatch(/^NEXT_LOCALE=nl;/);
    expect(response?.headers.get("cache-control")).toContain("private");
  });

  it("keeps the anonymous trial UI unindexed and never forwards the member cookie", async () => {
    const { fetch, result } = serve("/nl/trial", { headers: { cookie: "cws_session=member" } });
    const response = await result;
    expect(response?.headers.get("cache-control")).toBe("private, no-store");
    expect(response?.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(response?.headers.get("permissions-policy")).toContain("geolocation=(self)");
    expect(fetch.mock.calls[0][0].headers.has("cookie")).toBe(false);
  });

  it("preserves the OpenNext handler for member, app router and non-public requests", async () => {
    for (const [path, init] of [
      ["/nl/account"], ["/nl/plan"], ["/nl/films"], ["/api/premium/routes"], ["/nl/leiden?_rsc=x"],
      ["/nl/leiden", { method: "POST" }], ["/nl/leiden", { headers: { rsc: "1" } }],
      ["/nl/leiden", { headers: { cookie: "NEXT_LOCALE=nl; cws_session=member" } }],
      ["/nl/leiden", { headers: { authorization: "Bearer example" } }],
      ["/nl/leiden", { headers: { accept: "text/x-component" } }],
      ["/nl/leiden", { headers: { "Next-Router-Prefetch": "1" } }],
    ] as const) {
      const { result, fetch } = serve(path, init);
      expect(await result).toBeNull();
      expect(fetch).not.toHaveBeenCalled();
    }
    expect(await serve("/nl/leiden", {}, 404).result).toBeNull();
  });

  it("delivers discovery files to bots and never returns a body for HEAD", async () => {
    const response = await serve("/sitemap.xml", { method: "HEAD" }).result;
    expect(response?.headers.get("content-type")).toContain("application/xml");
    expect(response?.headers.has("set-cookie")).toBe(false);
    expect(response?.body).toBeNull();
  });

  it("keeps the language choice and query string on a root visit", async () => {
    const headers = { "Accept-Language": "it, de-DE;q=0.8, en;q=0.6" };
    expect((await serve("/?ref=day", { headers }).result)?.headers.get("location")).toBe("/de?ref=day");
    expect((await serve("/", { headers: { ...headers, cookie: "NEXT_LOCALE=en" } }).result)?.headers.get("location")).toBe("/en");
    expect((await serve("/").result)?.headers.get("location")).toBe("/nl");
  });
});
