import { readFileSync } from "node:fs";
import { getPlatformProxy } from "wrangler";
import { localMediaAssets } from "./local-media.mjs";

// Development only. No Cloudflare login, remote writes or test credentials.
const [action, value] = process.argv.slice(2);
if (action && (!["grant", "revoke", "media"].includes(action) || !value)) {
  throw new Error("Usage: node scripts/local-guide.mjs [grant|revoke email | media directory]");
}
const { env, dispose } = await getPlatformProxy({
  environment: "local", remoteBindings: false, envFiles: [],
});
try {
  const db = env.CWS_AUTH_DB;
  const statements = ["local-guide", "account-language", "guide-progress", "walk-preferences", "auth-attempts", "password-resets", "newsletter", "contact"]
    .map((file) => readFileSync(new URL("./" + file + ".sql", import.meta.url), "utf8")).join("\n")
    .split(";").map((sql) => sql.trim()).filter(Boolean);
  await db.batch(statements.map((sql) => db.prepare(sql)));
  if (action === "media") {
    const assets = localMediaAssets(value);
    for (const { path, key, mime } of assets) {
      await env.CWS_MEDIA.put(key, readFileSync(path), { httpMetadata: { contentType: mime } });
    }
    console.log(`Loaded ${assets.length} playback files into local R2.`);
  } else if (action) {
    const { meta } = await db.prepare("UPDATE users SET has_paid = ? WHERE email = ?")
      .bind(action === "grant" ? 1 : 0, value.trim().toLowerCase()).run();
    if (meta.changes !== 1) throw new Error("Register the account on localhost first.");
    console.log("Local access updated. Reload the guide.");
  } else {
    console.log("Local guide ready. Register on localhost, then run node scripts/local-guide.mjs grant <email>.");
  }
} finally {
  await dispose();
}
