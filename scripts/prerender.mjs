// After `vite build`: writes dist/<page>.html for each public page, with that page's title, description and canonical
// link, and its text already rendered, so crawlers and link previews that skip JavaScript see the real page.
// The app still starts as usual on top of it. Run by `npm run build`.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const serverOut = path.join(root, "node_modules", ".prerender");

await build({
  root,
  logLevel: "warn",
  build: { ssr: path.join(root, "src/prerender/entry.tsx"), outDir: serverOut, emptyOutDir: true, copyPublicDir: false },
  ssr: { noExternal: true },
});

const entry = await import(pathToFileURL(path.join(serverOut, "entry.js")).href);

// Vercel only serves these files if vercel.json sends the page there, so the two lists must match.
const vercel = JSON.parse(await readFile(path.join(root, "vercel.json"), "utf8"));
// Top-level pages ("/about") use the "/:page(...)" rewrite; guide pages ("/feasts/pascha") use "/:section(...)/:slug".
const pageRewrite = vercel.rewrites.find((rule) => rule.destination === "/:page.html");
const routed = new Set(pageRewrite?.source.match(/\(([^)]*)\)/)?.[1].split("|") ?? []);
const sectionRewrite = vercel.rewrites.find((rule) => rule.destination === "/:section/:slug.html");
const sections = new Set(sectionRewrite?.source.match(/\(([^)]*)\)/)?.[1].split("|") ?? []);
const missing = entry.PUBLIC_ROUTES.map((route) => route.path.slice(1)).filter((page) => {
  const [first, slug] = page.split("/");
  return slug ? !sections.has(first) : !routed.has(page);
});
if (missing.length) throw new Error(`prerender: add ${missing.join(", ")} to the page or section rewrite in vercel.json`);
const shell = await readFile(path.join(dist, "index.html"), "utf8");

function escape(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function replaceOnce(html, pattern, replacement, what) {
  if (!pattern.test(html)) throw new Error(`prerender: index.html has no ${what}`);
  return html.replace(pattern, replacement);
}

// Each page's own stylesheets, so the prerendered text is styled before the app starts (otherwise the guide pages
// show plain text and a screen-wide mark until their lazy chunk loads). Read from the dependency list Vite writes into
// the entry script: import("./ChurchGuide-xxxx.js"),__vite__mapDeps([105,3,...]) with the files in m.f=[...].
const PAGE_CHUNKS = {
  "/about": "About",
  "/privacy": "Privacy",
  "/privacy-policy": "Legal",
  "/terms": "Legal",
  "/cookies": "Legal",
  "/download": "Download",
  "/field-manual": "FieldManual",
  "/release-notes": "ReleaseNotes",
  "/saints": "Saints",
};
const chunkStyles = new Map();
for (const name of (await readdir(path.join(dist, "assets"))).filter((file) => /^index-.*\.js$/.test(file))) {
  const code = await readFile(path.join(dist, "assets", name), "utf8");
  const files = code.match(/m\.f=(\[[^\]]*\])/)?.[1];
  if (!files) continue;
  let list;
  try {
    list = JSON.parse(files);
  } catch {
    continue;
  }
  for (const match of code.matchAll(/import\("\.\/([A-Za-z]+)-[\w-]+\.js"\),__vite__mapDeps\(\[([\d,]+)\]\)/g)) {
    const styles = match[2].split(",").map((index) => list[Number(index)]).filter((file) => typeof file === "string" && file.endsWith(".css"));
    chunkStyles.set(match[1], styles);
  }
}
if (!chunkStyles.has("ChurchGuide")) console.warn("prerender: could not find the page stylesheets; pages will be unstyled until the app starts");

function pageStyles(pagePath) {
  const styles = chunkStyles.get(PAGE_CHUNKS[pagePath] ?? "ChurchGuide") ?? [];
  return styles
    .map((file) => `/${file.replace(/^\//, "")}`)
    .filter((href) => !shell.includes(`href="${href}"`))
    .map((href) => `<link rel="stylesheet" crossorigin href="${href}">`)
    .join("\n    ");
}

// Structured data for search engines: where a guide page sits (home, its index, the page). The site itself is described
// once, on the home page, below.
const PARENTS = {
  feasts: { path: "/feasts", name: "Feasts and fasts" },
  fasts: { path: "/feasts", name: "Feasts and fasts" },
  saints: { path: "/saint-prayers", name: "Prayers to the saints" },
};

function jsonLd(data) {
  // "<" is escaped so no text in the data can close the script element.
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

function breadcrumb(meta, url) {
  const [section, slug] = meta.path.slice(1).split("/");
  const parent = slug ? PARENTS[section] : null;
  if (!parent) return "";
  const name = meta.title.replace(/ \| Nepsis Shield$/, "").replace(/: [^:]*$/, "");
  const items = [
    { name: "Nepsis Shield", item: `${entry.SITE_ORIGIN}/` },
    { name: parent.name, item: `${entry.SITE_ORIGIN}${parent.path}` },
    { name, item: url },
  ];
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entryItem, index) => ({ "@type": "ListItem", position: index + 1, ...entryItem })),
  });
}

let written = 0;
for (const meta of entry.PUBLIC_ROUTES) {
  const url = entry.canonicalUrl(meta);
  let body;
  try {
    body = entry.render(meta.path);
  } catch (error) {
    // A page that can't render on the server still gets its own title and canonical link.
    console.warn(`prerender: ${meta.path} rendered without its text (${error.message})`);
    if (process.env.PRERENDER_DEBUG) console.warn(error.stack);
    body = null;
  }

  let html = shell;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escape(meta.title)}</title>`, "<title>");
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, "canonical link");
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, "og:url");
  html = replaceOnce(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escape(meta.description)}" />`, "description");
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escape(meta.title)}" />`, "og:title");
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escape(meta.title)}" />`, "twitter:title");
  // Shared links show the page's own description, not the site's.
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escape(meta.description)}" />`, "og:description");
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escape(meta.description)}" />`, "twitter:description");
  const crumbs = breadcrumb(meta, url);
  if (crumbs) html = html.replace("</head>", `  ${crumbs}\n  </head>`);
  if (body) {
    const styles = pageStyles(meta.path);
    if (styles) html = html.replace("</head>", `  ${styles}\n  </head>`);
    // React replaces everything inside #root when it starts, so this text is only what shows before then.
    html = replaceOnce(html, /<div id="root">[\s\S]*?<\/div>\s*<\/div>/, `<div id="root">${body}</div>`, "#root boot shell");
  }

  const file = path.join(dist, `${meta.path.slice(1)}.html`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  written += 1;
}

// The home page says what the site is, for search results. The app's other screens share this file, and share its
// canonical link to the home page, so the description fits them too.
await writeFile(
  path.join(dist, "index.html"),
  shell.replace(
    "</head>",
    `  ${jsonLd({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Nepsis Shield",
      url: `${entry.SITE_ORIGIN}/`,
      description: "A free Orthodox Christian prayer book for every day, and for those who serve.",
      inLanguage: "en",
    })}\n  </head>`,
  ),
);

// Addresses that are not pages get this file, with a real 404 status (Vercel serves 404.html for any path no rewrite
// sends elsewhere), so search engines do not record a missing page as a copy of the home page. The app still starts
// on top of it and shows its own "Page not found".
let notFound = shell;
notFound = replaceOnce(notFound, /<title>[^<]*<\/title>/, "<title>Page not found: Nepsis Shield</title>", "<title>");
notFound = notFound.replace(/\s*<link rel="canonical" href="[^"]*" \/>/, "").replace(/\s*<meta property="og:url" content="[^"]*" \/>/, "");
notFound = notFound.replace("</head>", `  <meta name="robots" content="noindex" />\n  </head>`);
notFound = replaceOnce(
  notFound,
  /<div id="root">[\s\S]*?<\/div>\s*<\/div>/,
  `<div id="root"><div class="boot-shell"><h1>Page not found</h1><p>There is no page at this address.</p><nav aria-label="Site"><a href="/today">Go to Today</a><a href="/">Home</a></nav></div></div>`,
  "#root boot shell",
);
await writeFile(path.join(dist, "404.html"), notFound);

// A sitemap, so crawlers find every public page even if they never follow a footer link. Every page is rebuilt with
// each deploy, so the build date is each page's last change.
const builtOn = new Date().toISOString().slice(0, 10);
const sitemapUrls = [`${entry.SITE_ORIGIN}/`, ...entry.PUBLIC_ROUTES.map((meta) => entry.canonicalUrl(meta))];
await writeFile(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
    .map((url) => `  <url><loc>${url}</loc><lastmod>${builtOn}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);

// The current version, so the Android app can tell when a newer one is out (src/lib/appUpdate.ts).
const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
await writeFile(path.join(dist, "version.json"), `${JSON.stringify({ version: pkg.version })}\n`);

// Every script and style the build made, so the service worker can keep screens the person never opened
// (Saints, About, a saint's page) for the day there is no signal. The Latin fonts, upright and italic, go too, so
// italic rubrics keep their face offline; other scripts (Greek, Cyrillic) are cached as used.
const assets = (await readdir(path.join(dist, "assets")))
  .filter((name) => /\.(js|css)$/.test(name) || /-latin-[a-z0-9]+-(normal|italic)-[^.]+\.woff2$/.test(name))
  .map((name) => `/assets/${name}`);
// The theme script runs before the app on every page, so the first paint is the right colour offline too.
assets.push("/theme-boot.js");
// The prayer rope and the picture tiles on Pray, Learn and the prayer screens, the saints' icons, and the gold icons,
// frames and paintings made for the app, so the counter, the tiles, the tab bar and Today are whole the first time
// they are opened with no signal.
for (const folder of ["illustrations", "icons/tiles", "icons/saints", "art/icons", "art/ornaments", "art/tiles"]) {
  const files = await readdir(path.join(dist, folder)).catch(() => []);
  for (const name of files.filter((file) => /\.(webp|png|jpg|svg)$/.test(file))) assets.push(`/${folder}/${name}`);
}
await writeFile(path.join(dist, "asset-list.json"), `${JSON.stringify(assets)}\n`);

await rm(serverOut, { recursive: true, force: true });
console.log(`prerender: wrote ${written} pages, 404.html, sitemap.xml, version.json and asset-list.json`);
