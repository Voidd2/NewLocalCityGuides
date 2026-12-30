import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";
import { getBlogPlaces } from "../src/data/blog-places";
import { blogPosts } from "../src/data/seo-content";
import manifest from "../src/app/manifest";

function keys(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, item]) => typeof item === "object" && item !== null ? keys(item, prefix + key + ".") : [prefix + key]).sort();
}
describe("CityWalkStories rebrand", () => {
  it("serves generated brand images without a locale redirect", () => {
    const source = readFileSync("src/proxy.ts", "utf8");
    const matcher = JSON.parse(source.match(/matcher:\s*(\[[^\n]+\])/)![1]) as string[];
    const matchesLocaleProxy = (url: string) => new RegExp("^" + matcher[0] + "$").test(url);
    for (const url of ["/icon", "/apple-icon", "/opengraph-image", "/pwa/icon/192", "/favicon.ico"]) {
      expect(matchesLocaleProxy(url), url).toBe(false);
    }
    for (const url of ["/", "/nl", "/en/routes", "/de/blog"]) {
      expect(matchesLocaleProxy(url), url).toBe(true);
    }
  });
  it("keeps all translated message keys aligned", () => {
    expect(keys(en)).toEqual(keys(nl)); expect(keys(de)).toEqual(keys(nl));
    for (const messages of [nl, en, de]) {
      expect(JSON.stringify(messages)).not.toMatch(/YourLocal\s*City\s*Guide/i);
      expect(messages.home.heroHeadline.length).toBeGreaterThan(15);
      expect(messages.footer.brandDescription.length).toBeGreaterThan(30);
    }
  });
  it("gives every blog real existing Leiden locations, photographs and coordinates", () => {
    for (const post of blogPosts) {
      const places = getBlogPlaces(post.slug);
      expect(places.length).toBeGreaterThan(0);
      for (const place of places) {
        expect(existsSync("public" + place.image)).toBe(true);
        expect(place.coords.lat).toBeGreaterThan(52.1);
        expect(place.coords.lat).toBeLessThan(52.2);
        expect(place.coords.lng).toBeGreaterThan(4.4);
        expect(place.href).toMatch(/^\/leiden\//);
      }
    }
  });
  it("uses server-side sessions while preserving saved-route storage", () => {
    expect(readFileSync("src/lib/auth-context.tsx", "utf8")).toContain('"/api/session/status"');
    expect(readFileSync("src/lib/saved-routes.ts", "utf8")).toContain('"ylcg_saved_routes"');
    expect(existsSync("src/lib/auth.ts")).toBe(false);
    expect(readFileSync("src/app/api/auth/login/route.ts", "utf8")).toContain('authenticate(request, "login")');
    expect(readFileSync("src/lib/session-server.ts", "utf8")).toContain("await verifyCredentials(");
  });
  it("does not render or bundle a demo-credential panel", () => {
    const source = readFileSync("src/components/dashboard/LoginPage.tsx", "utf8");
    expect(source).not.toContain("TEST_CREDENTIALS");
    expect(source).not.toContain("LeidenTest2026!");
  });
  it("uses the new brand in the installable app and supplied logo files", () => {
    expect(manifest().name).toBe("CityWalkStories Leiden");
    const color = manifest().theme_color;
    expect(color).toBe("#123630");
    expect(readFileSync("src/app/[locale]/layout.tsx", "utf8")).toContain(`themeColor: "${color}"`);
    expect(readFileSync("src/app/walk.css", "utf8")).toContain(`--ink: ${color}`);
    expect(existsSync("public/brand/citywalkstories-logo.svg")).toBe(true);
    expect(readFileSync("src/app/favicon.ico").readUInt16LE(2)).toBe(1);
    for (const file of ["src/app/icon.png", "src/app/apple-icon.png", "src/app/opengraph-image.png", "public/brand/app-icon-192.png", "public/brand/app-icon-512.png"]) {
      expect(readFileSync(file).subarray(1, 4).toString()).toBe("PNG");
    }
    expect(manifest().icons?.every(icon => icon.src.startsWith("/brand/"))).toBe(true);
  });
});
