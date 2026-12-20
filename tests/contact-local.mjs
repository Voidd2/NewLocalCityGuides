import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { getPlatformProxy } from "wrangler";

const port = process.argv[2] ?? "3123";
if (!/^\d{1,5}$/.test(port)) throw new Error("Provide a local port");
const origin = "http://localhost:" + port;
const { env, dispose } = await getPlatformProxy({ environment: "local", remoteBindings: false, envFiles: [] });
const db = env.CWS_AUTH_DB;
const email = randomUUID() + "@contact.invalid";
const message = "A question about the Waag";
const client = randomUUID();
const hour = Math.floor(Date.now() / 3600000);
const route = "/api/contact";

async function post(changes, status, source = origin) {
  const res = await fetch(origin + route, {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": client, origin: source },
    body: JSON.stringify({ email, message, locale: "en", website: "", ...changes }),
    redirect: "error",
  });
  assert.equal(res.status, status);
  assert.match(res.headers.get("cache-control"), /no-store/);
  assert.ok(!(await res.text()).includes(email));
}

try {
  assert.equal((await fetch(origin + route)).status, 405);
  await post({ message: "x" }, 400);
  await post({ website: "spam" }, 202);
  await post({ newsletter: true }, 400);
  await post({}, 403, "https://example.invalid");
  await post({}, 202);
  const rows = await db.prepare("SELECT message,locale FROM contact_messages WHERE email = ?").bind(email).all();
  assert.deepEqual(rows.results, [{ message, locale: "en" }]);
  assert.equal(await db.prepare("SELECT email FROM newsletter_subscriptions WHERE email=?").bind(email).first(), null);
  console.log("PASS local only. Contact stored privately once. No mailing list entry.");
} finally {
  try {
    await db.prepare("DELETE FROM contact_messages WHERE email = ?").bind(email).run();
    for (const window of [hour, hour + 1]) {
      const bucket = createHmac("sha256", "local-contact-preview").update("rate:" + window + ":contact:" + client).digest("hex");
      await db.prepare("DELETE FROM newsletter_rate WHERE bucket = ?").bind(bucket).run();
    }
  } finally { await dispose(); }
}
