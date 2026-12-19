import assert from "node:assert/strict";
import { getPlatformProxy } from "wrangler";

// Only exercise a developer's local Next server with an isolated, temporary account.
const port = process.argv[2] ?? "3000";
if (!/^\d{1,5}$/.test(port)) throw new Error("Provide a local port number");
const origin = "http://localhost:" + port;
const { env, dispose } = await getPlatformProxy({ environment: "local", remoteBindings: false, envFiles: [] });
const db = env.CWS_AUTH_DB;
const email = crypto.randomUUID() + "@local.test";
const body = JSON.stringify({ email, name: "Guide test", password: crypto.randomUUID() });
let cookie = "";
async function call(path, status, options = {}) {
  const res = await fetch(origin + "/api/" + path, {
    redirect: "error", ...options,
    headers: { "content-type": "application/json", origin, cookie, ...options.headers },
  });
  assert.equal(res.status, status, path + " returned " + res.status);
  assert.match(res.headers.get("cache-control"), /private, no-store/);
  return res;
}
const story = "premium/stories/L001?locale=nl";
const audio = "premium/media/L001/audio-en.mp3";
const video = "premium/media/L001/draft.mp4";
const routes = "premium/routes";
const progress = "premium/progress";
const paid = async (value) => {
  const change = await db.prepare("UPDATE users SET has_paid = ? WHERE email = ?").bind(value, email).run();
  assert.equal(change.meta.changes, 1, "The Next dev server must be using the local D1 binding");
};
try {
  for (const path of [story, audio, video, routes, progress]) await call(path, 401);
  const post = { method: "POST", body };
  const registration = await call("auth/register", 201, post);
  const session = registration.headers.get("set-cookie");
  assert.match(session, /HttpOnly/i);
  cookie = session.split(";")[0];
  for (const path of [story, audio, routes, progress]) await call(path, 403);
  await paid(1);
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
  assert.ok((await (await call("premium/stories/L001?locale=en&kind=transcript", 200)).json()).voiceOver);
  await call("premium/stories/L001?locale=fr", 400);
  await call("premium/stories/L999?locale=nl", 404);
  await call(video, 404);
  if ((await env.CWS_MEDIA.head("leiden/L001/audio-en.mp3"))?.size) {
    await call(audio, 200, { method: "HEAD" });
    const seek = await call(audio, 206, { headers: { range: "bytes=0-63" } });
    assert.equal((await seek.arrayBuffer()).byteLength, 64);
    assert.equal(seek.headers.get("content-type"), "audio/mpeg");
    await call(audio, 416, { headers: { range: "bytes=9999999999-" } });
  }
  await paid(0);
  await call(progress, 403);
  await call(story, 403);
  await call(audio, 403);
  await call("auth/logout", 200, { method: "POST" });
  await call(story, 401);
  const login = await call("auth/login", 200, post);
  cookie = login.headers.get("set-cookie").split(";")[0];
  await paid(1);
  await call(story, 200);
  await db.prepare("UPDATE sessions SET expires_at = 0 WHERE user_id = (SELECT id FROM users WHERE email = ?)").bind(email).run();
  await call(routes, 401);
  console.log("Local auth, free/paid/revoked access, progress, stories, logout and session expiry passed.");
} finally {
  try {
    await db.prepare("DELETE FROM users WHERE email = ?").bind(email).run();
  } finally { await dispose(); }
}
