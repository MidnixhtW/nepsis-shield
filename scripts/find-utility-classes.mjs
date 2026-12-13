// Checks that every class written as a literal in a className is one of the app's global classes
// (defined in src/styles/*.css: scripture-text, rubric, sr-only and so on). Everything else belongs in the
// component's own .module.css. Only className values are read, so prose and storage keys are never flagged.
// Usage: node scripts/find-utility-classes.mjs [files or folders...]   (default: src)
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const allowed = new Set();
for (const f of fs.readdirSync(path.join(root, "src/styles"))) {
  if (!f.endsWith(".css")) continue;
  const css = fs.readFileSync(path.join(root, "src/styles", f), "utf8");
  for (const m of css.matchAll(/\.([a-zA-Z][\w-]*)/g)) allowed.add(m[1]);
}
// The boot screen's classes live in index.html.
for (const m of fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/\.([a-zA-Z][\w-]*)\s*[{,]/g)) allowed.add(m[1]);

/** The text of each className value: the quoted string, or the whole {...} expression with its braces balanced. */
function classNameValues(src) {
  const out = [];
  const re = /\bclassName=/g;
  let m;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length;
    const start = i;
    if (src[i] === '"' || src[i] === "'") {
      const end = src.indexOf(src[i], i + 1);
      out.push({ at: start, text: src.slice(i, end + 1) });
      continue;
    }
    if (src[i] !== "{") continue;
    let depth = 0;
    for (; i < src.length; i++) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}" && --depth === 0) break;
    }
    out.push({ at: start, text: src.slice(start, i + 1) });
  }
  return out;
}

function walk(p, out) {
  const st = fs.statSync(p);
  if (st.isDirectory()) for (const f of fs.readdirSync(p)) walk(path.join(p, f), out);
  else if (p.endsWith(".tsx")) out.push(p);
  return out;
}

const targets = process.argv.slice(2).length ? process.argv.slice(2) : ["src"];
const files = targets.flatMap((t) => walk(path.resolve(root, t), []));
let total = 0;
for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  const found = [];
  for (const { at, text } of classNameValues(src)) {
    const unknown = [];
    for (const lit of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g)) {
      // A literal compared against (size === "lg") or passed to a method (line.startsWith("R.")) is data, not a class.
      const before = text.slice(0, lit.index).trimEnd();
      // Variant options passed as an object (buttonVariants({ size: "lg" })) are not classes either.
      if (/\(\{[^}]*\w\s*:$/.test(before) || /(===|!==|==|!=)$/.test(before) || /[\w$]\s*\($/.test(before.replace(/\b(classes)\($/, ""))) continue;
      for (const token of lit[2].replace(/\$\{[^}]*\}/g, " ").split(/\s+/).filter(Boolean)) {
        if (!allowed.has(token)) unknown.push(token);
      }
    }
    if (unknown.length) {
      const line = src.slice(0, at).split("\n").length;
      found.push(`  ${line}: ${unknown.slice(0, 8).join(" ")}${unknown.length > 8 ? " ..." : ""}`);
    }
  }
  if (found.length) {
    total += found.length;
    console.log(path.relative(root, file));
    console.log(found.join("\n"));
  }
}
console.log(total ? `\n${total} classNames with unknown classes.` : "No utility classes left.");
process.exit(total ? 1 : 0);
