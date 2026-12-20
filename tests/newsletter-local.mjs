import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { getPlatformProxy } from "wrangler";

const port = process.argv[2] ?? "3000";
if (!/^\d{1,5}$/.test(port)) throw new Error("Provide a local port");
const origin = "http://localhost:" + port;
const addr = randomUUID() + "@newsletter.invalid";
const choice = { email: addr, consent: true, source: "home", locale: "nl", version: "cws-marketing-3" };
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
  await post({ ...choice, version: "cws-leiden-1" }, 400);
  await post({ ...choice, version: "cws-leiden-single-2", futureCities: false }, 400);
  await post({ ...choice, futureCities: true }, 400);
  await post(choice, 403, "", "https://example.invalid");
  await post({ ...choice, website: "filled by bot" }, 202);
  assert.equal(await row(), null);
  assert.deepEqual(await post(choice, 202), { ok: true });
  const member = await row();
  assert.ok(member && member.confirmed_at === member.requested_at && member.future_cities === 0 && member.city === "Leiden");
  assert.equal(member.source, "home");
  assert.equal(member.consent_version, choice.version);
  assert.equal(member.locale, choice.locale);
  assert.equal(member.confirm_hash, null);
  assert.equal(member.sync_action, null);
  assert.equal(member.provider, "local");
  assert.equal(member.consent_text, "Ja, ik wil e-mails van CityWalkStories met aanbiedingen en reclame.");
  const cancel = { action: "unsubscribe", email: addr };
  const view = await fetch(origin + "/nl/privacy/newsletter", { redirect: "error" });
  assert.equal(view.status, 200);
  assert.equal((await row()).withdrawn_at, null);
  await post({ action: "confirm", token: "1".repeat(64) }, 400, "/manage");
  assert.deepEqual(await post(choice, 202), { ok: true });
  assert.deepEqual(await row(), member);
  await post(cancel, 403, "/manage", "https://example.invalid");
  assert.equal((await row()).withdrawn_at, null);
  const unknown = await post({ ...cancel, email: randomUUID() + "@newsletter.invalid" }, 200, "/manage");
  assert.deepEqual(await post(cancel, 200, "/manage"), unknown);
  const suppressed = await row();
  assert.equal(suppressed.email, null);
  assert.ok(suppressed.withdrawn_at >= suppressed.confirmed_at);
  await post(cancel, 200, "/manage");
  assert.deepEqual(await post(choice, 202), { ok: true });
  assert.equal((await row()).withdrawn_at, suppressed.withdrawn_at);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM users WHERE email = ?").bind(addr).first()).n, 0);
  console.log("PASS local D1 single opt-in, GET safety, unsubscribe, suppression and account separation.");
} finally {
  await db.prepare("DELETE FROM newsletter_subscriptions WHERE address_key = ?").bind(id).run();
  for (const prefix of ["signup:", "unsubscribe:"]) {
    await db.prepare("DELETE FROM newsletter_rate WHERE bucket = ? OR bucket = ?")
      .bind(hash("rate:" + hour + ":" + prefix + key), hash("rate:" + (hour + 1) + ":" + prefix + key)).run();
  }
  await dispose();
}
