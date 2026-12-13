import potrace from "potrace";
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
const dir = process.argv[2];
const files = (await readdir(dir)).filter((f) => /^(glyph-|shield-)/.test(f));
const out = {};
for (const f of files) {
  const svg = await new Promise((res, rej) =>
    potrace.trace(path.join(dir, f), { threshold: 128, turdSize: 6, optTolerance: 0.3, alphaMax: 1 }, (e, s) => (e ? rej(e) : res(s))),
  );
  const d = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(" ");
  const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/) ?? svg.match(/width="(\d+)" height="(\d+)"/);
  out[f.replace(/\.png$/, "")] = { w: +w, h: +h, d };
}
await writeFile(path.join(dir, "traced.json"), JSON.stringify(out));
for (const [k, v] of Object.entries(out)) console.log(k, v.w, v.h, v.d.length);
