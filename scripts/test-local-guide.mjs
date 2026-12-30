import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { getPlatformProxy } from "wrangler";
import { localMediaAssets } from "./local-media.mjs";
import { mediaObjectKey } from "../src/lib/media-keys.mjs";

// Only exercise a developer's local Next server with an isolated, temporary account.
const port = process.argv[2] ?? "3000";
if (!/^\d{1,5}$/.test(port)) throw new Error("Provide a local port number");
const origin = "http://localhost:" + port;
const films = process.env.NEXT_PUBLIC_LEIDEN_FILMS === "1";
const assets = process.argv[3] ? localMediaAssets(process.argv[3]) : [];
const { env, dispose } = await getPlatformProxy({ environment: "local", remoteBindings: false, envFiles: [] });
const db = env.CWS_AUTH_DB;
const email = crypto.randomUUID() + "@local.test";
const body = JSON.stringify({ email, name: "Guide test", language: "en", password: crypto.randomUUID() });
let cookie = "";
async function call(path, status, options = {}) {
  const res = await fetch(origin + "/api/" + path, {
    redirect: "error", ...options,
    headers: { "content-type": "application/json", origin, cookie, ...options.headers },
  });
  assert.equal(res.status, status, path + " returned " + res.status);
  const cache = (res.headers.get("cache-control") ?? "").toLowerCase().split(",").map(token => token.trim());
  assert.ok(cache.includes("private") && cache.includes("no-store") && !cache.includes("public"), path);
  return res;
}
const story = "premium/stories/L001?locale=nl";
const audio = "premium/media/L001/audio-en.mp3";
const video = "premium/media/WELCOME/video.mp4";
const media = [audio, video, "premium/media/L023/poster.webp", "premium/media/WELCOME/en.vtt"];
const mediaKey = (path) => mediaObjectKey(...path.split("/").slice(-2));
const routes = "premium/routes";
const progress = "premium/progress";
const paid = async (value) => {
  const change = await db.prepare("UPDATE users SET has_paid = ? WHERE email = ?").bind(value, email).run();
  assert.equal(change.meta.changes, 1, "The Next dev server must be using the local D1 binding");
};
async function checksum(stream) {
  const hash = createHash("sha256");
  for await (const chunk of stream) hash.update(chunk);
  return hash.digest("hex");
}

// Pass the same folder as the local seed command to check every delivered byte.
async function checkMedia() {
  if (!films) {
    for (const path of media) await call(path, 404);
    return;
  }
  for (const { id, name, mime, path } of assets) {
    const url = `premium/media/${id}/${name}`;
    const response = await call(url, 200);
    assert.equal(response.headers.get("content-type"), mime, url);
    const same = await checksum(response.body) === await checksum(createReadStream(path));
    assert.ok(same, "Local playback content differs for " + url);
  }
  if (assets.length) console.log(`Matched ${assets.length} private responses to local files.`);
  for (const [url, type] of [[audio, "audio/mpeg"], [video, "video/mp4"]]) {
    const [, , id, name] = url.split("/");
    const key = mediaObjectKey(id, name);
    const info = await env.CWS_MEDIA.head(key);
    if (!info?.size) {
      await call(url, 404, { method: "HEAD" });
      continue;
    }
    const metadata = await call(url, 200, { method: "HEAD" });
    assert.equal(metadata.headers.get("accept-ranges"), "bytes");
    const seek = await call(url, 206, { headers: { range: "bytes=0-63" } });
    assert.equal((await seek.arrayBuffer()).byteLength, 64);
    assert.equal(seek.headers.get("content-type"), type);
    assert.equal(seek.headers.get("content-range"), "bytes 0-63/" + info.size);
    await call(url, 416, { headers: { range: "bytes=9999999999-" } });
  }
}
try {
  for (const path of [story, ...media, routes, progress]) await call(path, 401);
  const post = { method: "POST", body };
  const registration = await call("auth/register", 201, post);
  const session = registration.headers.get("set-cookie");
  assert.match(session, /HttpOnly/i);
  cookie = session.split(";")[0];
  for (const path of [story, routes, progress]) await call(path, 403);
  await call(audio, films ? 403 : 404, { method: "HEAD" });
  if (films) {
    const { owner, unlockedId, stops } = await (await call("trial", 200)).json();
    assert.equal(unlockedId, null);
    assert.ok(stops.some(s => s.id === "L001"));
    await call("trial", 200, { method: "POST", body: JSON.stringify({ owner, id: "L001" }) });
    await call("trial", 409, { method: "POST", body: JSON.stringify({ owner, id: "L023" }) });
  }
  for (const path of [audio, video]) {
    const available = films && (await env.CWS_MEDIA.head(mediaKey(path)))?.size;
    await call(path, available ? 200 : 404, { method: "HEAD" });
  }
  await call("premium/media/L023/video.mp4", films ? 403 : 404, { headers: { range: "bytes=0-63" } });
  const introAvailable = films && (await env.CWS_MEDIA.head(mediaKey(video)))?.size;
  await paid(1);
  await checkMedia();
  assert.ok((await (await call(routes, 200)).json()).routes.length);
  const saved = await (await call(progress, 200)).json();
  assert.equal(saved.revision, 0);
  saved.routes.push({
    id: crypto.randomUUID(), name: "Walk", locationIds: ["L001", "L002"],
    arrivedLocationIds: ["L001"], createdAt: new Date().toISOString(),
  });
  const put = { method: "PUT", body: JSON.stringify(saved) };
  await call(progress, 403, { ...put, body: JSON.stringify({ ...saved, owner: "different-account" }) });
  await call(progress, 200, put);
  await call(progress, 409, put);
  assert.deepEqual((await (await call(progress, 200)).json()).routes, saved.routes);
  saved.routes[0].arrivedLocationIds.push("L003");
  await call(progress, 400, { ...put, body: JSON.stringify(saved) });
  const page = await (await call(story, 200)).json();
  assert.ok(page.readingText && !page.voiceOver);
  await call("premium/stories/L001?locale=en&kind=transcript", 404);
  await call("premium/stories/L001?locale=fr", 400);
  await call("premium/stories/L999?locale=nl", 404);
  await call("premium/media/L001/draft.mp4", 404);
  await call(video, introAvailable ? 200 : 404, { method: "HEAD" });
  await paid(0);
  await call(progress, 403);
  await call(story, 403);
  await call(video, introAvailable ? 206 : 404, { headers: { range: "bytes=0-63" } });
  await call("auth/logout", 200, { method: "POST" });
  await call(story, 401);
  await call(video, 401, { method: "HEAD" });
  const login = await call("auth/login", 200, post);
  cookie = login.headers.get("set-cookie").split(";")[0];
  await paid(1);
  await call(story, 200);
  await db.prepare("UPDATE sessions SET expires_at = 0 WHERE user_id = (SELECT id FROM users WHERE email = ?)").bind(email).run();
  await call(routes, 401);
  await call(video, 401, { headers: { range: "bytes=0-63" } });
  console.log("Local auth, free/paid/revoked access, progress, stories, logout and session expiry passed.");
} finally {
  try {
    await db.prepare("DELETE FROM users WHERE email = ?").bind(email).run();
  } finally { await dispose(); }
}
