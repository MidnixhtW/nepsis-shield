// Converts the day icons in public/icons/days from JPEG to WebP at the same pixel size, then lists the savings.
// Quality 80: the sources are already JPEG at q82 to q92, so WebP saves about 8 percent here (2095 kB to 1933 kB).
// Run: node scripts/images/days-to-webp.mjs [--delete]   (--delete removes each JPEG once its WebP is written)
// New Commons downloads land as JPEG; run this again after adding one, and give its size in src/lib/dayIcon.ts.
import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const folder = path.join(root, "public/icons/days");
const removeJpeg = process.argv.includes("--delete");

const files = (await readdir(folder)).filter((name) => /\.jpe?g$/i.test(name));
let before = 0;
let after = 0;
for (const name of files) {
  const source = path.join(folder, name);
  const target = path.join(folder, name.replace(/\.jpe?g$/i, ".webp"));
  const input = sharp(source);
  const { width, height } = await input.metadata();
  // Same dimensions as the source; metadata (EXIF, ICC beyond sRGB) is dropped, as on the JPEG copies.
  await input.webp({ quality: 80, effort: 6 }).toFile(target);
  const out = await sharp(target).metadata();
  if (out.width !== width || out.height !== height) throw new Error(`${name}: size changed to ${out.width}x${out.height}`);
  const [a, b] = await Promise.all([stat(source), stat(target)]);
  before += a.size;
  after += b.size;
  console.log(`${name}: ${width}x${height}, ${Math.round(a.size / 1024)} kB -> ${Math.round(b.size / 1024)} kB`);
  if (removeJpeg) await unlink(source);
}
console.log(`days-to-webp: ${files.length} files, ${Math.round(before / 1024)} kB -> ${Math.round(after / 1024)} kB`);
