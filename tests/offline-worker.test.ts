import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, it, expect, vi } from "vitest";

const origin = "https://citywalkstories.com";
const source = readFileSync("public/sw.js", "utf8");

function worker() {
  const handlers: Record<string, (event: unknown) => void> = {};
  const wait: Promise<unknown>[] = [];
  const waitUntil = (job: Promise<unknown>) => wait.push(job);
  const cache = { match: vi.fn(), put: vi.fn(async () => {}) };
  const caches = {
    open: vi.fn(async () => cache),
    keys: async () => ["ylcg-cws-v6-pages", "ylcg-cws-v6-assets", "other-app"],
    delete: vi.fn(async () => true),
  };
  const fetch = vi.fn<typeof globalThis.fetch>();
  const self = {
    location: { origin }, clients: { claim: vi.fn() }, skipWaiting: vi.fn(),
    addEventListener(name: string, handler: (event: unknown) => void) { handlers[name] = handler; },
  };
  runInNewContext(source, { self, caches, fetch, URL, Response });
  async function send(path: string, mode = "navigate", headers: Record<string, string> = {}, method = "GET") {
    const request = { url: new URL(path, origin).href, mode, headers: new Headers(headers), method };
    let answer: Promise<Response> | undefined;
    handlers.fetch({ request, waitUntil, respondWith(p: Promise<Response>) { answer = p; } });
    const result = await answer;
    await Promise.all(wait);
    return result;
  }
  return { send, fetch, caches, cache, async start() {
    handlers.install({ waitUntil });
    handlers.activate({ waitUntil });
    await Promise.all(wait);
  } };
}

describe("phone connection loss", () => {
  it("installs without requesting homepages or touching a language cookie, and retires only old guide caches", async () => {
    const w = worker();
    await w.start();
    expect(w.fetch).not.toHaveBeenCalled();
    expect(w.caches.delete.mock.calls.flat()).toEqual(["ylcg-cws-v6-pages", "ylcg-cws-v6-assets"]);
  });

  it.each(["nl", "de", "en"])("retries the same page in %s without caching account data", async lang => {
    const w = worker();
    w.fetch.mockResolvedValueOnce(new Response("Account")).mockRejectedValueOnce(new Error("offline"));
    const path = "/" + lang + "/dashboard?private=123";
    expect(await (await w.send(path))!.text()).toBe("Account");
    const result = await w.send(path);
    expect(result!.status).toBe(503);
    expect(result!.headers.get("Cache-Control")).toBe("no-store");
    const html = await result!.text();
    expect(html).toContain('lang="' + lang + '"');
    expect(html).toContain('<a href="">');
    expect(html).not.toMatch(/Account|private=123/);
    expect(w.caches.open).not.toHaveBeenCalled();
  });

  it("leaves API calls, partial video, server components, other sites and form posts alone", async () => {
    const w = worker();
    expect(await w.send("/api/auth")).toBeUndefined();
    expect(await w.send("/nl/films", "navigate", { Range: "bytes=0-2048" })).toBeUndefined();
    expect(await w.send("/nl/trial?_rsc=abc")).toBeUndefined();
    expect(await w.send("/nl/plan", "navigate", { RSC: "1" })).toBeUndefined();
    expect(await w.send("/en/login", "navigate", {}, "POST")).toBeUndefined();
    expect(await w.send("https://example.com/nl")).toBeUndefined();
    expect(w.fetch).not.toHaveBeenCalled();
  });

  it("can still load the public graph if browser storage is disabled", async () => {
    const w = worker();
    w.caches.open.mockRejectedValueOnce(new Error("storage disabled"));
    w.fetch.mockResolvedValueOnce(Response.json([1]));
    expect(await (await w.send("/routing/leiden.json", "cors"))!.json()).toEqual([1]);
    expect(w.fetch).toHaveBeenCalledTimes(1);
  });

  it("keeps a working street network while offline and skips private or invalid updates", async () => {
    const w = worker();
    const path = "/routing/leiden.json";
    w.fetch.mockResolvedValueOnce(Response.json([1]))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json([2], { headers: { "Cache-Control": "private" } }))
      .mockResolvedValueOnce(new Response("<html/>"));
    await w.send(path, "cors");
    for (let i = 0; i < 3; i++) {
      w.cache.match.mockResolvedValueOnce(Response.json([1]));
      expect(await (await w.send(path, "cors"))!.json()).toEqual([1]);
    }
    expect(w.cache.put).toHaveBeenCalledTimes(1);
  });
});
