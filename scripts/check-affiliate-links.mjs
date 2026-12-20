import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { validateAffiliateConfig, resolveProduct } from "../src/data/ticket-policy.mjs";

export { validateAffiliateConfig };
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const config = JSON.parse(fs.readFileSync(process.argv[2] ?? "content/affiliate-links.json", "utf8"));
  const errors = validateAffiliateConfig(config);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else {
    const current = config.links
      .map((link) => resolveProduct(config, link.product, "nl", "tickets"))
      .filter(Boolean);
    console.log(
      "Tickets:",
      current.length,
      "verified products in three languages,",
      current.filter((p) => p.sponsored).length,
      "with affiliate attribution.",
    );
  }
}
