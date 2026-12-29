import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Generate static variants only for the public guide. Never read private film
// posters or depend on a paid image transformation service at request time.
const sizes = JSON.parse(await readFile("src/data/photo-sizes.json", "utf8"));
const widths = [...sizes.imageSizes, ...sizes.deviceSizes];
const index = {};
const target = "public/cws-img";
const indexFile = "src/data/guide-photos.json";
const options = { quality: 81, effort: 3 };
let written = 0;
await mkdir(target, { recursive: true });
for (const folder of ["leiden", "locations", "museums", "routes", "spots"]) {
  const dir = "/images/" + folder;
  for (const name of (await readdir("public" + dir)).sort()) {
    if (!/\.(?:webp|jpe?g|png)$/i.test(name)) continue;
    const src = dir + "/" + name;
    const input = await readFile("public" + src);
    const key = createHash("sha256").update(input).update(JSON.stringify(options)).digest("hex").slice(0, 16);
    const meta = await sharp(input).metadata();
    const maxWidth = Math.min(meta.autoOrient.width, widths.at(-1));
    index[src] = [key, maxWidth];
    for (const width of new Set(widths.map(size => Math.min(size, maxWidth)))) {
      const dest = target + "/" + key + "-" + width + ".webp";
      if (existsSync(dest)) continue;
      const bytes = await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp(options).toBuffer();
      await writeFile(dest, bytes);
      written++;
    }
  }
}
const contents = JSON.stringify(index, null, 2) + "\n";
if (!existsSync(indexFile) || await readFile(indexFile, "utf8") !== contents) await writeFile(indexFile, contents);
console.log("Public photos:", Object.keys(index).length, "· New responsive files:", written);
