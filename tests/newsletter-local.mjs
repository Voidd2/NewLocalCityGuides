import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { getPlatformProxy } from "wrangler";

const port = process.argv[2] ?? "3000";
if (!/^\d{1,5}$/.test(port)) throw new Error("Provide a local port");
const origin = "http://localhost:" + port;
const addr = randomUUID() + "@newsletter.invalid";
const choice = { email: addr, consent: true, source: "home", locale: "nl", version: "cws-leiden-1", futureCities: true };
const { env, dispose } = await getPlatformProxy({ environment: "local", remoteBindings: false, envFiles: [] });
const db = env.CWS_AUTH_DB;
const hash = (value) => createHmac("sha256", "local-newsletter-preview").update(value).digest("hex");
const id = hash(addr);
const row = () => db.prepare("SELECT * FROM newsletter_subscriptions WHERE address_key = ?").bind(id).first();
const key = randomUUID();
const hour = Math.floor(Date.now() / 3600000);
async function post(data, status, tail = "", ref = origin) {
  const response = await fetch(origin + "/api/newsletter" + tail, {
    method: "POST", headers: { origin: ref, "Content-Type": "application/json", "cf-connecting-ip": key },
    body: JSON.stringify(data), redirect: "error",
  });
  assert.equal(response.status, status);
  assert.match(response.headers.get("cache-control"), /private, no-store/);
  return response.json();
}
try {
  assert.equal(await row(), null);
  await post({ ...choice, consent: false }, 400);
  await post(choice, 403, "", "https://example.invalid");
  assert.equal(await row(), null);
  const { preview } = await post(choice, 202);
  assert.ok(preview.confirm.startsWith("/nl/privacy/newsletter#confirm="));
  const pending = await row();
  assert.ok(pending && pending.confirmed_at === null && pending.future_cities === 1 && pending.city === "Leiden");
  assert.equal(pending.source, "home");
  assert.equal(pending.consent_version, choice.version);
  assert.equal(pending.locale, choice.locale);
  assert.ok(pending.consent_text.includes("CityWalkStories"));
  const confirm = { action: "confirm", token: preview.confirm.split("=")[1] };
  const cancel = { action: "unsubscribe", token: preview.unsubscribe.split("=")[1] };
  assert.ok(!JSON.stringify(pending).includes(confirm.token) && !JSON.stringify(pending).includes(cancel.token));
  const view = await fetch(origin + preview.confirm, { redirect: "error" });
  assert.equal(view.status, 200);
  assert.equal((await row()).confirmed_at, null);
  await post({ ...confirm, token: cancel.token }, 410, "/manage");
  assert.deepEqual(await post({ ...choice, futureCities: false }, 202), { ok: true });
  assert.equal((await row()).future_cities, 1);
  await post(confirm, 200, "/manage");
  assert.ok((await row()).confirmed_at >= pending.requested_at);
  await post(confirm, 410, "/manage");
  await post(cancel, 200, "/manage");
  const suppressed = await row();
  assert.equal(suppressed.email, null);
  assert.ok(suppressed.withdrawn_at >= suppressed.confirmed_at);
  await post(cancel, 200, "/manage");
  await post(confirm, 410, "/manage");
  assert.deepEqual(await post(choice, 202), { ok: true });
  assert.equal((await row()).withdrawn_at, suppressed.withdrawn_at);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM users WHERE email = ?").bind(addr).first()).n, 0);
  console.log("PASS local D1 consent, GET safety, confirmation, unsubscribe, replay protection, account separation.");
} finally {
  await db.prepare("DELETE FROM newsletter_subscriptions WHERE address_key = ?").bind(id).run();
  await db.prepare("DELETE FROM newsletter_rate WHERE bucket = ? OR bucket = ?")
    .bind(hash("rate:" + hour + ":" + key), hash("rate:" + (hour + 1) + ":" + key)).run();
  await dispose();
}
