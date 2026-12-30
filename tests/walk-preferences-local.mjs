import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { getPlatformProxy } from "wrangler";

// Run against a Next development server started with the local D1 bindings.
const port = process.argv[2] ?? "3123";
if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error("Provide a local port");
const origin = "http://localhost:" + port;
const preferences = "walk/preferences";
const network = "local-preferences-" + randomUUID();
const accounts = ["First", "Second"].map(name => ({
  email: randomUUID() + "@local.test", password: randomUUID(), name,
}));
const { env, dispose } = await getPlatformProxy({ environment: "local", remoteBindings: false, envFiles: [] });
const db = env.CWS_AUTH_DB;
const started = Date.now();

async function call(cookie, path, status, method = "GET", data, headers = {}) {
  const response = await fetch(origin + "/api/" + path, {
    method,
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
    headers: {
      origin, "content-type": "application/json", "cf-connecting-ip": network,
      ...(cookie && { cookie }), ...headers,
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  assert.equal(response.status, status, method + " " + path + " returned " + response.status);
  assert.match(response.headers.get("cache-control"), /private, no-store/);
  const body = await response.json();
  if (status >= 400) {
    assert.equal(typeof body.error, "string");
    assert.ok(!("preferences" in body) && !("owner" in body));
  }
  return { body, headers: response.headers };
}

async function signIn(account, action) {
  const { body, headers } = await call("", "session/" + action, action === "register" ? 201 : 200, "POST", account);
  const cookie = headers.get("set-cookie");
  assert.ok(cookie?.startsWith("cws_session=") && /HttpOnly/i.test(cookie), "Missing session cookie");
  assert.ok(body.user?.progressEnabled, "Start the Next development server with local sync enabled");
  const owner = body.user.id;
  const local = await db.prepare("SELECT id FROM users WHERE email = ?").bind(account.email).first();
  assert.ok(local?.id === owner, "Expected the Next server to be using the same local D1 binding");
  return { cookie: cookie.split(";")[0], owner };
}

async function expectProfile(device, expected) {
  const { body } = await call(device.cookie, preferences, 200);
  assert.ok(body.owner === device.owner, "Session has a different owner");
  assert.deepEqual(body.preferences, expected);
}

async function update(device, changes, expected) {
  const { body } = await call(device.cookie, preferences, 200, "PUT", { owner: device.owner, changes });
  assert.ok(body.owner === device.owner);
  assert.deepEqual(body.preferences, expected);
}

async function expectGuest(cookie, owner) {
  assert.equal((await call(cookie, "session/status", 200)).body.user, null);
  await call(cookie, preferences, 401);
  await call(cookie, preferences, 401, "PUT", { owner, changes: { L001: "liked" } });
}

async function signOut(device) {
  const { headers, body } = await call(device.cookie, "session/logout", 200, "POST", {});
  assert.equal(body.ok, true);
  assert.ok(/Max-Age=0/i.test(headers.get("set-cookie")), "Cookie was not cleared");
  // Even the previous cookie must have lost its server-side access.
  await expectGuest(device.cookie, device.owner);
}

async function cleanup() {
  const [a, b] = accounts.map(account => account.email);
  const ids = await db.prepare("SELECT id FROM users WHERE email IN (?, ?)").bind(a, b).all();
  await db.prepare("DELETE FROM users WHERE email IN (?, ?)").bind(a, b).run();
  for (const { id } of ids.results) {
    for (const table of ["sessions", "walk_preferences", "guide_progress"]) {
      const row = await db.prepare("SELECT COUNT(*) AS n FROM " + table + " WHERE user_id = ?").bind(id).first();
      assert.equal(row.n, 0, "Temporary records remain in " + table);
    }
  }

  // Remove only this run's throwaway identity counters, including a possible window boundary.
  const interval = 300_000;
  const buckets = [];
  for (let expires = started - (started % interval) + interval; expires <= Date.now() + interval; expires += interval) {
    for (const action of ["login", "register"]) {
      for (const label of ["network:" + network, "email:" + a, "email:" + b]) {
        const bucket = createHash("sha256").update(expires + ":" + action + ":" + label).digest("base64url");
        buckets.push(db.prepare("DELETE FROM auth_attempts WHERE bucket = ?").bind(bucket));
      }
    }
  }
  await db.batch(buckets);
}

try {
  await expectGuest("", "anonymous");
  const phone = await signIn(accounts[0], "register");
  await expectProfile(phone, {});
  const initial = { L001: "seen", L023: "liked", L003: "passed" };
  await update(phone, initial, initial);

  const tablet = await signIn(accounts[0], "login");
  assert.ok(phone.owner === tablet.owner && phone.cookie !== tablet.cookie, "Expected two independent sessions");
  await expectProfile(tablet, initial);
  const merged = { ...initial, L003: "neutral", L002: "liked" };
  await update(tablet, { L003: "neutral", L002: "liked" }, merged);
  await expectProfile(phone, merged);

  const other = await signIn(accounts[1], "register");
  assert.ok(phone.owner !== other.owner);
  await expectProfile(other, {});
  const otherChoices = { L001: "passed", L023: "seen" };
  await update(other, otherChoices, otherChoices);
  const denied = await call(other.cookie, preferences, 403, "PUT", { owner: phone.owner, changes: initial });
  assert.equal(denied.body.error, "session_changed");
  await call(phone.cookie, preferences, 403, "PUT", { owner: other.owner, changes: otherChoices });
  await call(phone.cookie, preferences, 400, "PUT", { owner: phone.owner, changes: { L001: "liked", L999: "seen" } });
  await call(phone.cookie, preferences, 400, "PUT", { owner: phone.owner, changes: { L001: "unknown" } });
  await call(phone.cookie, preferences, 400, "PUT", { owner: phone.owner, changes: {}, coords: {} });
  await call(phone.cookie, preferences, 415, "PUT", { owner: phone.owner, changes: {} }, { "content-type": "text/plain" });
  await call(phone.cookie, preferences, 403, "PUT", { owner: phone.owner, changes: {} }, { origin: "https://other.invalid" });
  await expectProfile(tablet, merged);
  await expectProfile(other, otherChoices);

  // The earlier saved-walk feature can suggest a visit, but cannot undo an explicit reset.
  await db.prepare("UPDATE users SET has_paid = 1 WHERE id = ?").bind(phone.owner).run();
  const saved = (await call(phone.cookie, "premium/progress", 200)).body;
  saved.routes.push({
    id: randomUUID(), name: "Local walk", createdAt: new Date().toISOString(),
    locationIds: ["L003", "L015"], arrivedLocationIds: ["L003", "L015"],
  });
  await call(phone.cookie, "premium/progress", 200, "PUT", saved);
  await expectProfile(tablet, { ...merged, L015: "seen" });
  await update(phone, { L015: "neutral" }, { ...merged, L015: "neutral" });
  await expectProfile(other, otherChoices);

  await signOut(phone);
  await expectProfile(tablet, { ...merged, L015: "neutral" });
  await signOut(tablet);
  await expectProfile(other, otherChoices);
  await signOut(other);
  await expectGuest("", phone.owner);
} finally {
  try { await cleanup(); } finally { await dispose(); }
}
console.log("Local walk preferences passed. Two sessions, separate accounts, saved visits, guest restrictions and cleanup confirmed.");
