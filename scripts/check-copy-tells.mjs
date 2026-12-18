// Fails if user-facing copy uses a wording tell: stock marketing words, chatbot phrases, "not X, but Y" and the other
// constructions in scripts/copy-tells.json, or dashes used as punctuation. The sibling of check-ai-tells.mjs, which
// covers the visual tells; this one reads the words.
//
// What it reads: JSX text, the shown JSX attributes (aria-label, title, placeholder, alt, label, description ...),
// toast calls, the i18n values in src/i18n/en.ts, plain-sentence string literals in src/ (template literals too, with
// "{x}" where an expression goes), route meta, index.html meta, the web manifest and public/offline.html.
// What it never reads: prayers, Scripture, hymns and service texts (see SACRED below), imports, class names, keys,
// URLs, ids, test ids, console messages and comments.
//
// Run with `pnpm lint:copy`. Prints file:line: rule: the string, and exits 1 if there is any hit.
// `--json` prints the hits as JSON; `--dump <file>` (or `--dump all`) prints every extracted string, marked SKIPPED
// where a sacred-text rule dropped it, for checking the exclusions.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lexicon = JSON.parse(await readFile(path.join(rootDir, "scripts/copy-tells.json"), "utf8"));

// ---------------------------------------------------------------------------------------------------------------
// Sacred text: never scanned, never changed. Every exclusion is here, with its reason.
//   path: a file, or a folder ending in "/". Omit for a rule that applies to every file.
//   whole: skip the whole file or folder.
//   keys: object properties whose value (string, array of strings, nested) is the prayer or scripture itself.
//   vars: top-level constants that hold a prayer or scripture.
//   stringArrayVars: every top-level constant that is a plain array of strings is a prayer text.
// App-written notes, intros, hints, explanations and instructions in the same files are still scanned.
// ---------------------------------------------------------------------------------------------------------------
const SACRED = [
  { path: "src/content/services/", whole: true, reason: "Full service texts (Hours, Compline, Akathist, Panikhida, canons): all liturgical." },
  { path: "src/content/narrationManifest.ts", whole: true, reason: "Audio clip file lists for narrated prayers; no copy." },
  { keys: ["troparion", "troparia", "kontakion", "kontakia", "verses", "psalm", "hymn", "scripture", "lines"], reason: "Hymns, psalm verses and prayer lines wherever they appear (lines is the app-wide name for a prayer's text)." },
  { path: "src/content/prayerBookTexts.ts", stringArrayVars: true, reason: "Each top-level string array (trisagion, morningTrinity, griefPrayer ...) is a prayer; lines holds the saints' prayers." },
  { path: "src/content/dailyPrayerSteps.ts", keys: ["body"], reason: "body is the text of each office step: prayers, psalms and the rubrics said with them." },
  { path: "src/content/prayersToLearn.ts", keys: ["sections"], vars: ["CREED_SECTIONS", "PSALM_90_VERSES", "PSALM_50_VERSES"], reason: "The prayer split into sections to learn, the Creed and Psalms 90 and 50. The hint is app-written and scanned." },
  { path: "src/content/sharedPrayers.ts", keys: ["lines"], reason: "Prayers shared by East and West. origin is app-written and scanned." },
  { path: "src/content/rosary.ts", keys: ["text", "scripture"], vars: ["rosaryPrayers", "angelus", "reginaCaeli"], reason: "Rosary, Angelus and Regina Caeli texts and the mystery's Gospel line. Step notes are scanned." },
  { path: "src/content/churchBooks/", keys: ["lines", "text", "blocks", "verses", "heading", "incipit", "daySection", "meditation", "prayer", "versicle", "adore", "hymn"], vars: ["ADORE", "ADORE_LATE", "STABAT_MATER", "blocks"], reason: "Prayers, offices and psalms from the four church prayer books, word for word as printed. Titles, when and summary are app-written and scanned." },
  { path: "src/content/westernMass.ts", reason: "Nothing skipped by key: body is the app's own description of each part. Quoted Mass texts inside it are dropped by the quotation rule below." },
  { path: "src/content/westernOffice.ts", keys: ["lines"], vars: ["GLORIA", "OUR_FATHER"], reason: "Western morning and evening office texts." },
  { path: "src/content/westernCompline.ts", keys: ["lines"], reason: "Western Compline texts." },
  { path: "src/content/westernAdvent.ts", keys: ["collect"], reason: "The old Roman collects for each Advent Sunday. The theme is scanned." },
  { path: "src/content/litanyOfHumility.ts", vars: ["DELIVER", "GRANT", "desires", "fears", "litanyOfHumility"], reason: "The litany itself. LITANY_OF_HUMILITY_NOTE is app-written and scanned." },
  { path: "src/content/familyPrayer.ts", keys: ["say", "text"], reason: "What the family says aloud and the children's prayers. Notes, saint stories and lessons are scanned." },
  { path: "src/content/fathersSayings.ts", keys: ["text"], reason: "The sayings of the Desert Fathers, in Budge's wording." },
  { path: "src/content/myPatrons.ts", keys: ["prayer", "line"], reason: "The prayer to each patron and the scripture or saying quoted under it (line, with lineSource)." },
  { path: "src/content/fieldManual.ts", keys: ["prayer"], reason: "The prayer for each situation and role. Checklists and practices are scanned." },
  { path: "src/content/greatFeasts.ts", keys: ["greeting", "response"], reason: "The feast greeting and its answer (\"Christ is risen!\" \"Indeed He is risen!\")." },
  { path: "src/lib/greatFeasts.ts", keys: ["greeting", "response"], reason: "Same feast greetings as the content file." },
  { path: "src/lib/feastGreetings.ts", keys: ["greeting", "response", "text"], reason: "Feast greetings and their answers, and the Paschal greeting in six languages." },
  { path: "src/lib/fastingSeasons.ts", keys: ["text"], reason: "The short traditional texts for each season ({ text, source }: the Prayer of St Ephraim, the Paschal troparion, the Bridegroom troparion ...). Themes and practices are scanned." },
  { path: "src/lib/patronSaints.ts", keys: ["prayer"], reason: "The prayer to the patron for each need. need and note are app-written and scanned." },
  { path: "src/components/app/ArabicPrayers.tsx", keys: ["arabic", "english"], reason: "Short prayers in Arabic with their English text." },
];

// Two rules that apply to every scanned string, after the list above:
//   Quotation: text inside quotes ("...", “...”, '...' or ‘...’) is a quotation (a prayer, a verse, a saint's words, a hymn
//   title) and is replaced by "…" before the rules run, so app prose around it is still checked.
//   Feast greetings ("Christ is risen!", "Indeed He is risen!") inside app copy are cut out the same way.
//   Liturgical register: a string still written in the register of prayer (thee, thou, thy, hast, amen, "have mercy on
//   us", "O Lord", "pray to God for me") is a prayer the lists above did not reach, and is skipped whole.
const QUOTED = /"[^"\n]*"|“[^”\n]*”|‘[^’\n]*’(?![\w])|(?<![\w])'[^'\n]+'(?![\w])/g;
const LITURGICAL =
  /\b(thee|thou|thy|thine|thyself|hast|hath|didst|dost|doth|shalt|wilt|art thou|unto|amen|alleluia|hallowed|beseech|vouchsafe)\b|\bo (lord|god|christ|theotokos|master|most holy|heavenly|holy)\b|\bhave mercy on (me|us)\b|\blord,? have mercy\b|\bglory to (the father|thee)\b|\bpray (to (god|christ)( our god)? )?for (me|us)\b/i;
// Feast greetings inside app copy ("Christ is risen! The feast of feasts.") are cut out like quotations.
const GREETINGS = /\b(christ is (risen|born|baptized|ascended|in our midst)|(indeed|truly) he is( risen| born| baptized| ascended)?|he is and shall be|glorify him)\b!?/gi;

// Decided exceptions: [file, rule, exact snippet of the string, reason]. Empty to start. Prefer a better rule or a
// SACRED entry over an allowlist line.
const ALLOW = [];

// Pages and strings where contextWords count: they read as marketing there, not as prayer or teaching.
const MARKETING_FILES = new Set([
  "src/pages/Home.tsx",
  "src/pages/About.tsx",
  "src/pages/Download.tsx",
  "src/lib/routeMeta.ts",
  "index.html",
  "public/manifest.webmanifest",
  "src/components/app/QuickStartDialog.tsx",
]);

// JSX attributes whose value is shown or read aloud.
const SHOWN_ATTRS = new Set([
  "aria-label", "aria-description", "aria-valuetext", "aria-roledescription", "title", "placeholder", "alt", "label",
  "description", "subtitle", "heading", "hint", "caption", "summary", "message", "text", "note", "body", "intro",
  "emptyText", "emptyMessage", "confirmLabel", "cancelLabel", "actionLabel", "buttonLabel", "helpText", "eyebrow",
  "lead", "tooltip",
]);
// Calls whose string arguments are never shown.
const SKIP_CALLS = new Set([
  "log", "warn", "error", "info", "debug", "trace", "group", "groupCollapsed", "time", "timeEnd", "assert", // console.*
  "cn", "clsx", "classNames", "cx", "getItem", "setItem", "removeItem", "querySelector", "querySelectorAll",
  "getElementById", "addEventListener", "removeEventListener", "matchMedia", "fetch", "privacyFetch", "URL",
  "URLSearchParams", "createElement", "setAttribute", "getAttribute", "removeAttribute", "CustomEvent", "Event",
  "dispatchEvent", "startsWith", "endsWith", "includes", "split", "replace", "replaceAll", "indexOf", "lastIndexOf",
  "padStart", "padEnd", "join", "match", "test", "RegExp", "toLocaleDateString", "toLocaleTimeString",
  "toLocaleString", "DateTimeFormat", "NumberFormat", "PluralRules", "navigate", "useNavigate", "t", "require",
  "import", "get", "set", "has", "delete", "open", "postMessage", "registerPlugin", "lazy", "localeCompare",
  "Get", "Set", "Map", "Symbol", "getPropertyValue", "setProperty", "closest", "matches", "keyFor", "storageKey",
]);
// Object properties whose string value is never shown.
const SKIP_KEYS = new Set([
  "id", "key", "slug", "href", "url", "src", "path", "to", "className", "class", "icon", "type", "kind", "mode",
  "variant", "size", "tone", "role", "testId", "dataTestId", "storageKey", "route", "anchor", "hash",
  "color", "background", "image", "img", "audio", "file", "mime", "format", "locale", "lang", "tag", "category",
  "group", "cats", "churches", "candle", "position", "duration", "sourceUrl", "ocaTroparionUrl", "search", "lang",
  "learnId", "value", "event", "channel", "target", "rel", "method", "displayName",
]);
// JSX inline elements whose text belongs to the surrounding sentence.
const INLINE_TAGS = new Set(["a", "abbr", "b", "bdi", "cite", "code", "em", "i", "kbd", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "time", "u", "Link", "br"]);

const ENTITIES = { amp: "&", apos: "'", quot: '"', nbsp: " ", lt: "<", gt: ">", mdash: "\u2014", ndash: "\u2013", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…", middot: "·", times: "×", copy: "©", thinsp: " ", ensp: " ", emsp: " " };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENTITIES[e.toLowerCase()] ?? m));
}

// ---------------------------------------------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------------------------------------------
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (w) => new RegExp(`(?<![\\w-])${esc(w).replace(/'/g, "['’]")}(?![\\w-])`, "gi");
const words = lexicon.words.map((w) => ({ w, re: wordRe(w) }));
const phrases = lexicon.phrases.map((w) => ({ w, re: wordRe(w) }));
const stats = lexicon.statisticalWords.map((w) => ({ w, re: wordRe(w) }));
const contexts = lexicon.contextWords.map((w) => ({ w, re: wordRe(w) }));
const regexes = lexicon.regexes.map((r) => ({ why: r.why, re: new RegExp(r.pattern, r.flags.includes("u") ? r.flags : r.flags + "u") }));

function dashHits(text) {
  const out = [];
  if (/[\u2014\u2015]/.test(text)) out.push("em dash");
  if (/\s--\s/.test(text)) out.push("double hyphen");
  for (const m of text.matchAll(/\u2013/g)) {
    // 8–10, pp. 12–18 and an unspaced {x}–{x} are number ranges; a spaced {x} – {x} is a separator.
    const unspaced = text[m.index - 1] === "}" && text[m.index + 1] === "{";
    const before = text.slice(0, m.index).trimEnd().slice(-1);
    const after = text.slice(m.index + 1).trimStart().slice(0, 1);
    if (!(/\d/.test(before) && /\d/.test(after)) && !unspaced) { out.push("en dash"); break; }
  }
  for (const m of text.matchAll(/(\S)\s+-\s+(\S)/g)) {
    if (!(/\d/.test(m[1]) && /\d/.test(m[2]))) { out.push("spaced hyphen"); break; }
  }
  return out;
}

// A capitalized context word in mid-sentence is a name (Holy Week, the Transfiguration, the Old Testament).
function isProperUse(text, index) {
  if (!/[A-Z]/.test(text[index])) return false;
  const before = text.slice(0, index).trimEnd();
  return before.length > 0 && !/[.!?:]$/.test(before);
}

// Traditional phrases that contain a context word ("learn by heart", "in peace"), from copy-tells.json.
const exempt = (lexicon.contextExempt ?? []).map((p) => wordRe(p));
function exemptAt(text, index, length) {
  return exempt.some((re) => [...text.matchAll(re)].some((m) => m.index <= index && m.index + m[0].length >= index + length));
}

// Filler adverbs (honestly, simply, quietly ...) count only in filler position. After a verb and before a
// preposition, a conjunction or the end of the clause they are adverbs of manner: "look honestly at your life",
// "pray simply until rest returns", "keep the day quietly."
const MANNER_AFTER = /^\s*(?:[,.;:!?)]|$|(?:at|with|and|or|until|to|before|after|in|on|without|if|for|from|today|now|as|than|but|while|when)\b)/i;
function fillerUse(text, index, length) {
  const before = text.slice(0, index).trimEnd();
  if (!before || /[.!?:]$/.test(before)) return true; // sentence-initial: "Simply tap", "Honestly, ..."
  return !MANNER_AFTER.test(text.slice(index + length));
}

function checkString(s) {
  const text = s.text;
  const found = [];
  for (const { w, re } of words) if (text.match(re)) found.push(`word: ${w}`);
  const phraseHits = [];
  for (const { w, re } of phrases) for (const m of text.matchAll(re)) phraseHits.push({ w, start: m.index, end: m.index + m[0].length });
  for (const h of phraseHits) {
    const covered = phraseHits.some((o) => o !== h && o.start <= h.start && o.end >= h.end && o.end - o.start > h.end - h.start);
    if (!covered && !found.includes(`phrase: ${h.w}`)) found.push(`phrase: ${h.w}`);
  }
  for (const { why, re } of regexes) if (re.test(text)) found.push(`construction: ${why}`);
  for (const d of dashHits(text)) found.push(`dash: ${d}`);
  if (s.marketing) {
    for (const { w, re } of contexts) {
      for (const m of text.matchAll(re)) {
        if (isProperUse(text, m.index) || exemptAt(text, m.index, m[0].length)) continue;
        found.push(`context: ${w}`);
        break;
      }
    }
  }
  return found;
}

// ---------------------------------------------------------------------------------------------------------------
// Extraction from TypeScript and TSX
// ---------------------------------------------------------------------------------------------------------------
function looksLikeCopy(raw, loose) {
  const text = raw.trim();
  if (/\{x\}\s+[\u2013\u2014]\s+\{x\}/.test(text)) return true; // `${name} – ${SITE}`: a title built round a dash
  if (!/[A-Za-z]{2,}/.test(text.replace(/\{x\}/g, " "))) return false;
  if (/^(https?:|mailto:|tel:|data:|blob:|\/|\.\/|\.\.\/|#|@|\.[a-z])/.test(text)) return false;
  if (/\.(svg|png|jpe?g|gif|webp|mp3|m4a|ogg|json|ts|tsx|css|html|pdf|ics|apk)$/i.test(text)) return false; // file names, spaces and all
  const code = text.replace(/\{x\}/g, "");
  if (/^[\w-]+(\/[\w.-]+)+$/.test(text)) return false; // paths
  if (/^(var\(|rgba?\(|hsla?\(|calc\(|translate|cubic-bezier)/.test(text)) return false;
  if (/=>|[{};]\s*$|^\s*[<{]/.test(code)) return false;
  if (loose) return true;
  if (!/\s/.test(text)) return /^[A-Z][a-z’']*[.!?…]?$/.test(text); // one capitalized word; not ChevronDown or NKJV
  const tokens = text.split(/\s+/);
  const classy = tokens.every((t) => /^[a-z0-9\-:_[\]/.%#()!&>*=,@]+$/.test(t)) && tokens.some((t) => /[-:[\]]/.test(t));
  if (classy) return false;
  if (/^[\d\s.,:%a-z]*(px|rem|em|ms|s|deg|vh|vw|fr)\b/.test(text) && !/[A-Z]/.test(text) && /\d/.test(text)) return false;
  if (/^[yMdHhmsaEL\s\-/:.,']+$/.test(text)) return false; // date formats
  return /[A-Za-z]{2,}/.test(text);
}

function propName(node) {
  const n = node.name;
  if (!n) return undefined;
  if (ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isPrivateIdentifier(n)) return n.text;
  return undefined;
}
function calleeName(call) {
  const e = call.expression;
  if (ts.isIdentifier(e)) return e.text;
  if (ts.isPropertyAccessExpression(e)) return e.name.text;
  return undefined;
}
function isToastCall(call) {
  const e = call.expression;
  if (ts.isIdentifier(e)) return e.text === "toast" || e.text === "toastUndo";
  if (ts.isPropertyAccessExpression(e)) return ts.isIdentifier(e.expression) && e.expression.text === "toast";
  return false;
}

function sacredRulesFor(rel) {
  return SACRED.filter((r) => !r.path || (r.path.endsWith("/") ? rel.startsWith(r.path) : rel === r.path));
}

function templateText(node) {
  if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isStringLiteral(node)) return node.text;
  let out = node.head.text;
  for (const span of node.templateSpans) out += "{x}" + span.literal.text;
  return out;
}

const counters = { scanned: 0, skippedSacredRule: 0, skippedLiturgical: 0, skippedQuotedOnly: 0, skippedFiles: 0 };
const skippedByReason = new Map();
const bump = (reason) => skippedByReason.set(reason, (skippedByReason.get(reason) ?? 0) + 1);

function extractTs(rel, source) {
  const sf = ts.createSourceFile(rel, source, ts.ScriptTarget.Latest, true, rel.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const rules = sacredRulesFor(rel);
  const sacredKeys = new Map();
  const sacredVars = new Map();
  let stringArrayVars = null;
  for (const r of rules) {
    for (const k of r.keys ?? []) sacredKeys.set(k, r.reason);
    for (const v of r.vars ?? []) sacredVars.set(v, r.reason);
    if (r.stringArrayVars) stringArrayVars = r.reason;
  }
  const isI18n = rel === "src/i18n/en.ts";
  const fileMarketing = MARKETING_FILES.has(rel);
  const out = [];
  const consumed = new Set();
  const lineOf = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;

  // Why a literal is sacred, or undefined. Walks up to the nearest named container.
  function sacredReason(node) {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) {
        const name = propName(p);
        if (name && sacredKeys.has(name)) return sacredKeys.get(name);
        // keep walking: a sacred key higher up (lines: [{...}]) still covers it, but a named non-sacred key nearer
        // does not reset it.
      }
      if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name)) {
        if (sacredVars.has(p.name.text)) return sacredVars.get(p.name.text);
        if (stringArrayVars && p.initializer && ts.isArrayLiteralExpression(p.initializer) && isTopLevel(p)) {
          const allStrings = p.initializer.elements.every((e) => ts.isStringLiteral(e) || ts.isTemplateExpression(e) || ts.isNoSubstitutionTemplateLiteral(e) || ts.isSpreadElement(e));
          if (allStrings) return stringArrayVars;
        }
        return undefined;
      }
    }
    return undefined;
  }
  function isTopLevel(decl) {
    const stmt = decl.parent?.parent;
    return stmt && ts.isVariableStatement(stmt) && stmt.parent === sf;
  }

  // Classify a literal by its context. Returns {surface} to scan, or null to skip.
  function classify(node) {
    let child = node;
    let p = node.parent;
    // Climb through wrappers that pass the value along unchanged.
    while (p && (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isSatisfiesExpression?.(p) || ts.isTypeAssertionExpression?.(p) ||
      (ts.isConditionalExpression(p) && p.condition !== child) ||
      (ts.isBinaryExpression(p) && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandToken].includes(p.operatorToken.kind) && p.right === child))) {
      child = p;
      p = p.parent;
    }
    if (!p) return null;
    if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p) || ts.isLiteralTypeNode(p) || ts.isImportTypeNode?.(p)) return null;
    if (ts.isBinaryExpression(p)) {
      const k = p.operatorToken.kind;
      if ([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.InKeyword, ts.SyntaxKind.InstanceOfKeyword].includes(k)) return null;
      if (k === ts.SyntaxKind.PlusToken) return { surface: "plain" };
    }
    if (ts.isCaseClause(p)) return null;
    if (ts.isElementAccessExpression(p) && p.argumentExpression === child) return null;
    if ((ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p) || ts.isMethodDeclaration(p)) && p.name === child) return null;
    if (ts.isPropertyAssignment(p) && p.initializer === child) {
      const name = propName(p);
      if (name && (SKIP_KEYS.has(name) || /(?:Id|Key|Url|Href|Class|ClassName|Path|Src|Slug)$/.test(name))) return null;
    }
    if (ts.isJsxAttribute(p) || (ts.isJsxExpression(p) && p.parent && ts.isJsxAttribute(p.parent))) {
      const attr = ts.isJsxAttribute(p) ? p : p.parent;
      const name = attr.name.getText(sf);
      return SHOWN_ATTRS.has(name) ? { surface: "attr", loose: true } : null;
    }
    if (ts.isJsxExpression(p) && p.parent && (ts.isJsxElement(p.parent) || ts.isJsxFragment(p.parent))) return { surface: "jsx", loose: true };
    if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && p.arguments?.includes(child)) {
      if (ts.isCallExpression(p) && isToastCall(p)) return { surface: "toast", loose: true };
      const name = ts.isCallExpression(p) ? calleeName(p) : (ts.isIdentifier(p.expression) ? p.expression.text : undefined);
      if (ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression) && ts.isIdentifier(p.expression.expression) && p.expression.expression.text === "console") return null;
      if (ts.isCallExpression(p) && p.expression.kind === ts.SyntaxKind.ImportKeyword) return null;
      if (name && SKIP_CALLS.has(name)) return null;
    }
    // Anything else: a plain literal somewhere in code.
    return { surface: "plain" };
  }

  function inToast(node) {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isCallExpression(p) && isToastCall(p)) return true;
      if (ts.isFunctionLike(p) && !ts.isArrowFunction(p)) return false;
    }
    return false;
  }
  function inConsole(node) {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression) && ts.isIdentifier(p.expression.expression) && p.expression.expression.text === "console") return true;
      if (ts.isBlock(p) || ts.isSourceFile(p)) return false;
    }
    return false;
  }

  function push(node, text, surface, marketing) {
    out.push({ file: rel, line: lineOf(node), raw: text.replace(/\s+/g, " ").trim(), surface, marketing });
  }

  // JSX text runs: the text of an element with its inline children, as one string.
  function jsxRuns(el) {
    const runs = [];
    let cur = null;
    const flush = () => { if (cur && /[A-Za-z]/.test(cur.text)) runs.push(cur); cur = null; };
    const add = (node, text) => { if (!cur) cur = { node, text: "" }; cur.text += text; };
    const walkChildren = (children) => {
      // Links and spans are part of a sentence only when there is text beside them. A nav of bare links is a list.
      const hasText = children.some((c) => (ts.isJsxText(c) && c.text.trim()) || (ts.isJsxExpression(c) && c.expression && (ts.isStringLiteral(c.expression) || ts.isTemplateExpression(c.expression) || ts.isNoSubstitutionTemplateLiteral(c.expression))));
      for (const c of children) {
        if (ts.isJsxText(c)) { if (c.text.trim()) add(c, decode(c.text)); else if (cur) cur.text += " "; consumed.add(c); }
        else if (ts.isJsxExpression(c)) {
          if (!c.expression) continue;
          if (ts.isStringLiteral(c.expression) || ts.isNoSubstitutionTemplateLiteral(c.expression)) { add(c, c.expression.text); consumed.add(c.expression); }
          else if (ts.isTemplateExpression(c.expression)) { add(c, templateText(c.expression)); consumed.add(c.expression); }
          else if (cur) cur.text += "{x}";
          else add(c, "{x}");
        } else if (ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c)) {
          const tag = (ts.isJsxElement(c) ? c.openingElement.tagName : c.tagName).getText(sf);
          if (INLINE_TAGS.has(tag) && (hasText || cur)) {
            if (ts.isJsxElement(c)) { consumedEls.add(c); walkChildren(c.children); }
            else if (tag === "br") { if (cur) cur.text += " "; }
            else if (cur) cur.text += "{x}";
          } else flush();
        } else flush();
      }
    };
    walkChildren(el.children);
    flush();
    return runs.map((r) => ({ ...r, text: r.text.replace(/(\{x\}\s*)+$/g, "").replace(/^(\s*\{x\})+\s*/g, "") })).filter((r) => /[A-Za-z]{2,}/.test(r.text));
  }
  const consumedEls = new Set();

  function visit(node) {
    if ((ts.isJsxElement(node) || ts.isJsxFragment(node)) && !consumedEls.has(node)) {
      for (const run of jsxRuns(node)) push(run.node, run.text, "jsx", fileMarketing);
    }
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) && !consumed.has(node)) {
      handleLiteral(node);
      if (ts.isTemplateExpression(node)) {
        // Expressions inside a template are visited for their own literals.
        node.templateSpans.forEach((span) => visit(span.expression));
        return;
      }
    }
    ts.forEachChild(node, visit);
  }

  function handleLiteral(node) {
    const text = templateText(node);
    if (inConsole(node)) return;
    let c = classify(node);
    const toast = c !== null && inToast(node);
    if (toast) {
      const prop = node.parent && ts.isPropertyAssignment(node.parent) ? propName(node.parent) : undefined;
      if (prop && SKIP_KEYS.has(prop)) return;
      c = { surface: "toast", loose: true };
    }
    if (!c) return;
    if (isI18n) c = { surface: "i18n", loose: true };
    if (!looksLikeCopy(text, c.loose)) return;
    const reason = sacredReason(node);
    if (reason) { counters.skippedSacredRule++; bump(reason); return; }
    push(node, text, c.surface, fileMarketing || toast);
  }

  visit(sf);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Extraction from HTML and the manifest
// ---------------------------------------------------------------------------------------------------------------
function lineAt(source, index) {
  return source.slice(0, Math.max(0, index)).split("\n").length;
}

function extractHtml(rel, source, { body }) {
  const out = [];
  const marketing = MARKETING_FILES.has(rel);
  const push = (index, text) => { const t = decode(text).replace(/\s+/g, " ").trim(); if (/[A-Za-z]{2,}/.test(t)) out.push({ file: rel, line: lineAt(source, index), raw: t, surface: "html", marketing }); };
  for (const m of source.matchAll(/<title>([\s\S]*?)<\/title>/gi)) push(m.index, m[1]);
  for (const m of source.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const key = (tag.match(/\b(?:name|property)\s*=\s*"([^"]+)"/i) || [])[1] ?? "";
    if (!/^(description|og:title|og:description|og:site_name|og:image:alt|twitter:title|twitter:description|twitter:image:alt|application-name|apple-mobile-web-app-title)$/i.test(key)) continue;
    const content = (tag.match(/\bcontent\s*=\s*"([^"]*)"/i) || [])[1];
    if (content) push(m.index, content);
  }
  for (const m of source.matchAll(/\b(?:alt|aria-label|title|placeholder)\s*=\s*"([^"]+)"/gi)) push(m.index, m[1]);
  // Visible text: the body (offline.html) or the noscript block (index.html), without scripts and styles.
  const region = body ? source : (source.match(/<noscript>[\s\S]*?<\/noscript>/i)?.[0] ?? "");
  const regionStart = body ? 0 : source.indexOf(region);
  const stripped = region.replace(/<(script|style|head|title)\b[\s\S]*?<\/\1>/gi, (s) => " ".repeat(s.length)).replace(/<!--[\s\S]*?-->/g, (s) => " ".repeat(s.length));
  // Break on block tags so each paragraph or heading is its own string.
  const blocks = stripped.split(/<\/?(?:p|h[1-6]|li|div|section|main|header|footer|button|a|ul|ol|body|html|noscript|br)\b[^>]*>/i);
  let cursor = 0;
  for (const block of blocks) {
    const at = stripped.indexOf(block, cursor);
    cursor = at + block.length;
    const text = block.replace(/<[^>]+>/g, "");
    if (/[A-Za-z]{2,}/.test(text)) push(regionStart + at + (text.length - text.trimStart().length), text);
  }
  return out;
}

function extractManifest(rel, source) {
  const out = [];
  const data = JSON.parse(source);
  const keys = new Set(["name", "short_name", "description", "label"]);
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      for (const [k, val] of Object.entries(v)) {
        if (keys.has(k) && typeof val === "string") {
          const idx = source.indexOf(JSON.stringify(val).slice(1, -1));
          out.push({ file: rel, line: lineAt(source, idx), raw: val, surface: "manifest", marketing: true });
        } else walk(val);
      }
    }
  };
  walk(data);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------------------------------------------
async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name) && !/\.(d|test|spec)\.tsx?$/.test(entry.name)) yield full;
  }
}

const strings = [];
for await (const file of walk(path.join(rootDir, "src"))) {
  const rel = path.relative(rootDir, file).split(path.sep).join("/");
  const whole = sacredRulesFor(rel).find((r) => r.whole);
  if (whole) { counters.skippedFiles++; bump(whole.reason); continue; }
  strings.push(...extractTs(rel, await readFile(file, "utf8")));
}
for (const [rel, opts] of [["index.html", { body: false }], ["public/offline.html", { body: true }]]) {
  strings.push(...extractHtml(rel, await readFile(path.join(rootDir, rel), "utf8"), opts));
}
strings.push(...extractManifest("public/manifest.webmanifest", await readFile(path.join(rootDir, "public/manifest.webmanifest"), "utf8")));

// Quotation and liturgical-register rules, then the checks.
const scanned = [];
for (const s of strings) {
  const text = s.raw.replace(QUOTED, '"…"').replace(GREETINGS, "…");
  if (!/[A-Za-z]{2,}/.test(text.replace(/"…"/g, "").replace(/\{x\}/g, "")) && !/[\u2013\u2014]/.test(text)) { counters.skippedQuotedOnly++; continue; }
  if (LITURGICAL.test(text)) { counters.skippedLiturgical++; continue; }
  scanned.push({ ...s, text });
}
counters.scanned = scanned.length;

const dumpIndex = process.argv.indexOf("--dump");
if (dumpIndex > 0) {
  const target = process.argv[dumpIndex + 1];
  for (const s of strings.filter((x) => target === "all" || x.file === target)) {
    const kept = scanned.find((x) => x === s || (x.file === s.file && x.line === s.line && x.raw === s.raw));
    console.log(`${s.file}:${s.line} [${s.surface}${s.marketing ? ",mkt" : ""}${kept ? "" : ",SKIPPED"}] ${s.raw}`);
  }
  process.exit(0);
}

const hits = [];
const statCandidates = new Map();
for (const s of scanned) {
  for (const rule of checkString(s)) hits.push({ ...s, rule });
  for (const { w, re } of stats) {
    const n = [...s.text.matchAll(re)].filter((m) => fillerUse(s.text, m.index, m[0].length)).length;
    if (n) {
      if (!statCandidates.has(s.file)) statCandidates.set(s.file, []);
      statCandidates.get(s.file).push({ s, w, n });
    }
  }
}
for (const [, list] of statCandidates) {
  const total = list.reduce((a, b) => a + b.n, 0);
  if (total >= 2) for (const { s, w } of list) hits.push({ ...s, rule: `statistical: ${w} (${total} in this file)` });
}

const allowed = (h) => ALLOW.some(([file, rule, snippet]) => file === h.file && h.rule.startsWith(rule) && h.text.includes(snippet));
const seen = new Set();
const final = hits.filter((h) => {
  const k = `${h.file}:${h.line}:${h.rule}:${h.text}`;
  if (seen.has(k) || allowed(h)) return false;
  seen.add(k);
  return true;
}).sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);

const skipped = counters.skippedSacredRule + counters.skippedLiturgical + counters.skippedQuotedOnly;
const summary = `Scanned ${counters.scanned} strings. Skipped ${skipped} as sacred text (${counters.skippedSacredRule} by the SACRED list, ${counters.skippedLiturgical} by the liturgical-register rule, ${counters.skippedQuotedOnly} that were nothing but a quotation or greeting) and ${counters.skippedFiles} whole files.`;

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ counters, skippedByReason: Object.fromEntries(skippedByReason), hits: final.map(({ file, line, rule, text, surface }) => ({ file, line, rule, text, surface })) }, null, 1));
  process.exit(final.length ? 1 : 0);
}

console.log(summary);
if (final.length) {
  console.error(`Found ${final.length} wording tell${final.length === 1 ? "" : "s"} in user-facing copy:`);
  for (const h of final) console.error(`${h.file}:${h.line}: ${h.rule}: ${h.text}`);
  process.exit(1);
}
console.log("No wording tells in user-facing copy.");
