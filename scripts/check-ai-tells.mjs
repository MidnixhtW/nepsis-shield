// Fails the build if a first-generation "AI look" pattern comes back into src/: all-caps labels, wide tracking,
// gradient text, glass blur and gradient fills. The repo has none of these today; this keeps it that way.
// Run with `pnpm lint:tells`. Prints file:line for every hit and exits 1 if there is any.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(rootDir, "src");
const extensions = new Set([".ts", ".tsx", ".js", ".jsx", ".css", ".html"]);

// Each pattern matches the Tailwind class as a whole token (or the CSS it compiles to), so words like
// `toUpperCase()` or a prayer that says "uppercase" in a sentence do not trip it by accident.
const patterns = [
  { name: "uppercase", re: /(?<![\w-])uppercase(?![\w-])/ },
  { name: "text-transform: uppercase", re: /text-transform\s*:\s*uppercase/i },
  { name: "tracking-wide / -wider / -widest", re: /(?<![\w-])tracking-wide(?:r|st)?(?![\w-])/ },
  { name: "bg-clip-text", re: /(?<![\w-])bg-clip-text(?![\w-])/ },
  { name: "backdrop-blur", re: /(?<![\w-])backdrop-blur(?:-[\w[\].]+)?(?![\w-])|backdrop-filter\s*:\s*blur/ },
  { name: "bg-gradient-", re: /(?<![\w-])bg-gradient-/ },
  // The shadcn template's own imports, found in most AI-builder repos (a 40-repo survey, December 2026).
  { name: "clsx / class-variance-authority import", re: /from\s+["'](?:clsx|class-variance-authority|tailwind-merge)["']/ },
  { name: "lucide-react import", re: /from\s+["']lucide-react["']/ },
];

// Legitimate uses, listed explicitly so each one is a decision, not an accident: [path relative to the repo root,
// pattern name, reason]. Keyboard handling and data strings belong here if they ever need one of these words.
// Empty today: nothing in src/ uses any of the patterns.
const allowed = [];

function isAllowed(file, patternName) {
  return allowed.some(([allowedFile, allowedPattern]) => allowedFile === file && allowedPattern === patternName);
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (extensions.has(path.extname(entry.name))) yield full;
  }
}

const hits = [];
for await (const file of walk(srcDir)) {
  const relative = path.relative(rootDir, file).split(path.sep).join("/");
  const lines = (await readFile(file, "utf8")).split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const pattern of patterns) {
      if (pattern.re.test(line) && !isAllowed(relative, pattern.name)) {
        hits.push(`${relative}:${index + 1}: ${pattern.name}: ${line.trim()}`);
      }
    }
  });
}

if (hits.length) {
  console.error(`Found ${hits.length} banned AI-look pattern${hits.length === 1 ? "" : "s"} in src/:`);
  for (const hit of hits) console.error(hit);
  process.exit(1);
}
console.log("No banned AI-look patterns in src/.");
