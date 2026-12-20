import { existsSync, readFileSync } from "node:fs";
import { getPlatformProxy } from "wrangler";

// Development only. No Cloudflare login, remote writes or test credentials.
const [action, email] = process.argv.slice(2);
if (action && (!["grant", "revoke"].includes(action) || !email)) {
  throw new Error("Usage: node scripts/local-guide.mjs [grant|revoke email]");
}
const { env, dispose } = await getPlatformProxy({
  environment: "local", remoteBindings: false, envFiles: [],
});
try {
  const db = env.CWS_AUTH_DB;
  const statements = ["local-guide", "guide-progress", "walk-preferences", "auth-attempts", "newsletter", "contact"]
    .map((file) => readFileSync(new URL("./" + file + ".sql", import.meta.url), "utf8")).join("\n")
    .split(";").map((sql) => sql.trim()).filter(Boolean);
  await db.batch(statements.map((sql) => db.prepare(sql)));
  if (action) {
    const { meta } = await db.prepare("UPDATE users SET has_paid = ? WHERE email = ?")
      .bind(action === "grant" ? 1 : 0, email.trim().toLowerCase()).run();
    if (meta.changes !== 1) throw new Error("Register the account on localhost first.");
    console.log("Local access updated. Reload the guide.");
  } else {
    const audio = new URL("../private-media/de-burcht-en.mp3", import.meta.url);
    if (existsSync(audio)) {
      await env.CWS_MEDIA.put("leiden/L001/audio-en.mp3", readFileSync(audio));
    }
    console.log("Local guide ready. Register on localhost, then run node scripts/local-guide.mjs grant <email>.");
  }
} finally {
  await dispose();
}
