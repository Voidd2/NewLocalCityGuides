import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";

// Generate anonymous HTML alongside the client chunks OpenNext copies to Workers
// Static Assets. No requests to the live site, session cookies or D1 bindings.
const dir = ".next/server/app";
const xml = await readFile(join(dir, "sitemap.xml.body"), "utf8");
const pages = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc));
if (!pages.length) throw new Error("Missing public sitemap");
const manifest = Object.create(null);
const target = ".next/static/cws-public";
const documents = {
  "/sitemap.xml": "application/xml",
  "/robots.txt": "text/plain",
  "/llms.txt": "text/plain",
  "/llms-full.txt": "text/plain",
};

async function save(path, data, mime) {
  const file = join(target, path + ".body");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
  manifest[path] = mime;
}

for (const [path, mime] of Object.entries(documents)) {
  await save(path, await readFile(join(dir, path + ".body")), mime);
}

// Standalone is the build mode used by OpenNext. Regular local builds use the CLI.
const host = "127.0.0.1";
const probe = createServer();
await new Promise((resolve, reject) => probe.once("error", reject).listen(0, host, resolve));
const port = String(probe.address().port);
await new Promise(resolve => probe.close(resolve));
const base = "http://" + host + ":" + port;
const standalone = ".next/standalone/server.js";
const args = process.env.NEXT_PRIVATE_STANDALONE === "true" && existsSync(standalone)
  ? [standalone] : ["node_modules/next/dist/bin/next", "start", "-H", host, "-p", port];
const server = spawn(process.execPath, args, {
  env: { ...process.env, HOSTNAME: host, PORT: port, NODE_ENV: "production" },
  stdio: ["ignore", "inherit", "inherit"], windowsHide: true,
});
try {
  const deadline = Date.now() + 90000;
  while (true) {
    if (server.exitCode !== null || Date.now() > deadline) throw new Error("Local Next build did not start");
    try {
      const response = await fetch(base + "/robots.txt", { signal: AbortSignal.timeout(10000) });
      if (response.ok && (await response.text()).includes("Sitemap:")) break;
    } catch { /* Wait for the loopback listener. */ }
    await pause(250);
  }
  // The R2 streaming Worker is bundled separately by Wrangler. Use the actual
  // Next build's public launch mode even if the build shell has since changed.
  const status = await fetch(base + "/api/premium/status", { redirect: "error", signal: AbortSignal.timeout(10000) });
  const beta = status.headers.get("X-CWS-Beta");
  if (!status.ok || (beta !== "0" && beta !== "1") || (await status.json()).hasPaid !== false) {
    throw new Error("Cannot verify the anonymous guide status for the streaming Worker");
  }
  await writeFile(".next/cws-beta.json", JSON.stringify({ enabled: beta === "1" }));
  for (const url of pages) {
    const path = url.pathname;
    if (url.search || url.hash || !/^\/(nl|en|de)(\/[a-z0-9-]+)*$/.test(path) || path in manifest) {
      throw new Error("Unexpected URL in public sitemap: " + path);
    }
    const response = await fetch(base + path, { redirect: "error", signal: AbortSignal.timeout(30000) });
    const html = await response.text();
    if (!response.ok || !html.includes('rel="canonical" href="' + url.href + '"') ||
        !html.includes('<html lang="' + path.slice(1, 3) + '"') ||
        !html.includes('name="robots" content="index, follow"') || !html.includes("</html>") ||
        html.includes("NEXT_HTTP_ERROR_FALLBACK") || html.includes('name="robots" content="noindex')) {
      throw new Error("Unexpected anonymous document for " + path + " (" + response.status + ")");
    }
    await save(path, html, "text/html");
  }
  // These four pages contain only the anonymous UI. Session and trial data always
  // come from no-store endpoints after hydration, even on an authenticated visit.
  for (const locale of ["nl", "en", "de"]) {
    for (const page of ["login", "trial", "account", "dashboard"]) {
      const path = "/" + locale + "/" + page;
      const response = await fetch(base + path, { redirect: "error", signal: AbortSignal.timeout(30000) });
      const html = await response.text();
      if (!response.ok || !html.includes('<html lang="' + locale + '"') || path in manifest ||
          !html.includes('name="robots" content="noindex') || !html.includes("</html>") ||
          html.includes("NEXT_HTTP_ERROR_FALLBACK") || html.includes("cws_session=")) {
        throw new Error("Unexpected account shell for " + path + " (" + response.status + ")");
      }
      await save(path, html, "text/html");
    }
  }
  await writeFile(".next/cws-documents.json", JSON.stringify(manifest));
  console.log("Prepared " + pages.length + " public HTML pages and " + Object.keys(documents).length + " discovery files.");
} finally {
  server.kill();
}
