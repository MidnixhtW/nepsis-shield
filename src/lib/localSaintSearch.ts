import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import type { CalendarMode } from "@/lib/settings";
import { GUIDE_SAINTS, slugify } from "@/lib/churchGuide";
import { fixedDate } from "@/lib/fastingSeasons";
import { nameDaySaints } from "@/content/nameDaySaints";
import { WESTERN_SAINTS } from "@/content/westernSaints";
import { findPatronNeeds, patronNeeds, scorePatronNeed, tokenizeSaintQuery, type PatronNeed } from "@/lib/patronSaints";
import type { OcaIndexEntry } from "@/lib/ocaSaints";

const DAILY_SAINT_INDEX_KEY = "saints:daily-index:v1";
const MAX_STORED_DAYS = 370;

type StoredDailySaintDay = {
  dateKey: string;
  calendarMode: CalendarMode;
  saints: string[];
  sourceUrl: string;
  updatedAt: number;
};

type StoredDailySaintIndex = {
  days: StoredDailySaintDay[];
};

export type LocalSaintNameResult = {
  name: string;
  source: "today" | "daily" | "patron";
  dateKey?: string;
  calendarMode?: CalendarMode;
  sourceUrl?: string;
  updatedAt?: number;
  /** Patron saints have a page in the app, at /saints/<slug>. */
  slug?: string;
  /** Other words the saint is found by (the patron list's search names). */
  search?: string;
};

export type LocalSaintSearchResults = {
  patrons: PatronNeed[];
  saintNames: LocalSaintNameResult[];
};

function normalizeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function readDailySaintIndex(): StoredDailySaintIndex {
  const stored = getStoredItem<StoredDailySaintIndex>(DAILY_SAINT_INDEX_KEY);
  if (!stored || !Array.isArray(stored.days)) return { days: [] };

  return {
    days: stored.days
      .filter((day) => day?.dateKey && Array.isArray(day.saints))
      .map((day) => ({
        dateKey: day.dateKey,
        calendarMode: day.calendarMode,
        saints: day.saints.filter(Boolean),
        sourceUrl: day.sourceUrl,
        updatedAt: typeof day.updatedAt === "number" ? day.updatedAt : 0,
      })),
  };
}

function writeDailySaintIndex(index: StoredDailySaintIndex) {
  setStoredItem(DAILY_SAINT_INDEX_KEY, {
    days: index.days
      .slice()
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
      .slice(0, MAX_STORED_DAYS),
  });
}

export function upsertDailySaints(params: {
  dateKey: string;
  calendarMode: CalendarMode;
  saints: string[];
  sourceUrl: string;
}) {
  const saints = Array.from(new Set(params.saints.map((saint) => saint.trim()).filter(Boolean)));
  if (!saints.length) return;

  const index = readDailySaintIndex();
  const nextDay: StoredDailySaintDay = {
    dateKey: params.dateKey,
    calendarMode: params.calendarMode,
    saints,
    sourceUrl: params.sourceUrl,
    updatedAt: Date.now(),
  };

  const days = index.days.filter(
    (day) => !(day.dateKey === params.dateKey && day.calendarMode === params.calendarMode),
  );
  writeDailySaintIndex({ days: [nextDay, ...days] });
}

function storedDailySaintResults(): LocalSaintNameResult[] {
  return readDailySaintIndex().days.flatMap((day) =>
    day.saints.map((name) => ({
      name,
      source: "daily" as const,
      dateKey: day.dateKey,
      calendarMode: day.calendarMode,
      sourceUrl: day.sourceUrl,
      updatedAt: day.updatedAt,
    })),
  );
}

// One result per saint page, under the saint's full name ("Saint Nicholas of Japan", not "Nicholas Japan").
function patronSaintNameResults(): LocalSaintNameResult[] {
  const bySlug = new Map<string, LocalSaintNameResult>();
  for (const item of patronNeeds) {
    const slug = slugify(item.saints);
    if (!bySlug.has(slug)) bySlug.set(slug, { name: item.saints, source: "patron", slug, search: item.search });
  }
  return [...bySlug.values()];
}

function scoreSaintName(result: LocalSaintNameResult, query: string) {
  const tokens = tokenizeSaintQuery(query);
  if (!tokens.length) return 0;

  const haystack = [result.name, result.search, result.dateKey, result.calendarMode].filter(Boolean).join(" ").toLowerCase();
  const normalizedQuery = normalizeName(query);
  const normalizedName = normalizeName(result.name);
  let score = normalizedName === normalizedQuery ? 20 : normalizedName.includes(normalizedQuery) ? 8 : 0;

  for (const token of tokens) {
    if (haystack.includes(token)) score += 2;
  }

  // The bonuses below only reorder saints that already match; a saint that does not match is never listed.
  if (score === 0) return 0;
  if (result.source === "today") score += 3;
  if (result.source === "patron") score += 1;

  return score;
}

export function searchLocalSaintNames(
  query: string,
  currentDaily?: { dateKey: string; calendarMode: CalendarMode; saints: string[]; sourceUrl: string },
  limit = 20,
) {
  const currentResults: LocalSaintNameResult[] = currentDaily
    ? currentDaily.saints.map((name) => ({
        name,
        source: "today",
        dateKey: currentDaily.dateKey,
        calendarMode: currentDaily.calendarMode,
        sourceUrl: currentDaily.sourceUrl,
        updatedAt: Date.now(),
      }))
    : [];

  const scored = [...currentResults, ...storedDailySaintResults(), ...patronSaintNameResults()]
    .map((result) => ({ result, score: scoreSaintName(result, query) }))
    .filter(({ score }) => score > 0);

  const deduped = new Map<string, { result: LocalSaintNameResult; score: number }>();
  for (const item of scored) {
    const key = normalizeName(item.result.name);
    const existing = deduped.get(key);
    if (!existing || item.score > existing.score || item.result.source === "today") deduped.set(key, item);
  }

  return Array.from(deduped.values())
    .sort((a, b) => b.score - a.score || (b.result.updatedAt ?? 0) - (a.result.updatedAt ?? 0) || a.result.name.localeCompare(b.result.name))
    .slice(0, limit)
    .map(({ result }) => result);
}

export function searchLocalSaintLibrary(
  query: string,
  currentDaily?: { dateKey: string; calendarMode: CalendarMode; saints: string[]; sourceUrl: string },
): LocalSaintSearchResults {
  return {
    patrons: query.trim()
      ? patronNeeds
          .map((item) => ({ item, score: scorePatronNeed(item, query) }))
          .filter(({ score }) => score > 0)
          .sort((a, b) => b.score - a.score || a.item.need.localeCompare(b.item.need))
          .map(({ item }) => item)
      : patronNeeds,
    saintNames: query.trim() ? searchLocalSaintNames(query, currentDaily) : [],
  };
}

export { findPatronNeeds };

// ---- The saints browser ---------------------------------------------------------------------------------------------
// Every saint the app itself knows, kept on the device so the list works offline: the patron list (each with a page
// here), the Saints of the West (each with one line of the life) and the name-day saints. One entry per saint; a saint
// found in more than one list keeps its page, its line and every name it is searched by.

export type LibrarySaint = {
  id: string;
  name: string;
  /** The Church-calendar feast, when the app knows it. */
  month: number | null;
  day: number | null;
  /** One line about the saint, from the app's own lists. Saints without one show only their name and date. */
  line?: string;
  /** Patron saints have a page at /saints/<slug>. */
  slug?: string;
  /** What the OCA's lives search is given for this saint. */
  search: string;
  haystack: string;
};

/** A saint the browser lists, with the civil date of the feast on the person's calendar this year. */
export type BrowsedSaint = LibrarySaint & { date: Date | null; today?: boolean; dateKey?: string; ocaId?: string };

let library: LibrarySaint[] | null = null;

// Words that say what kind of saint, not which one. "the Great" stays, so St Basil the Great and St Basil of Ostrog
// are told apart.
const KIND_WORDS = new Set(["saint", "saints", "sts", "the", "and", "holy", "martyr", "martyrs", "greatmartyr", "hieromartyr", "apostle", "apostles", "archangel", "archangels", "righteous", "prophet", "venerable", "blessed", "elder", "elders", "wonderworker", "equal"]);
// Spellings the lists use for the same saint.
const SPELLINGS: Record<string, string> = { nectarios: "nektarios", paraskevi: "paraskeva" };

function distinctiveWords(text: string) {
  return text
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/great\s*martyr/g, "greatmartyr")
    .split(/[^a-z]+/)
    .filter((word) => word.length > 2 && !KIND_WORDS.has(word))
    .map((word) => SPELLINGS[word] ?? word);
}

function within(a: string[], b: string[]) {
  return a.length > 0 && a.every((word) => b.includes(word));
}

/**
 * The entries a saint's name stands for: the names share all the words of the shorter one (`also` holds other names
 * the saint is known by). One best entry, or none when two tie.
 */
function matchingEntries(name: string, entries: LibrarySaint[], also: string[] = []) {
  const own = distinctiveWords(name);
  const known = distinctiveWords([name, ...also].join(" "));
  return entries
    .map((entry) => ({ entry, words: distinctiveWords(entry.name) }))
    .filter(({ words }) => within(words, known) || within(own, words))
    .map(({ entry, words }) => ({ entry, score: words.filter((word) => known.includes(word)).length - Math.abs(words.length - own.length) / 10 }))
    .sort((x, y) => y.score - x.score);
}

function sameSaint(name: string, entries: LibrarySaint[], also: string[] = []) {
  const scored = matchingEntries(name, entries, also);
  if (!scored.length || (scored[1] && scored[1].score === scored[0].score)) return null;
  return scored[0].entry;
}

export function saintLibrary(): LibrarySaint[] {
  if (library) return library;
  const entries: LibrarySaint[] = [];

  for (const saint of GUIDE_SAINTS) {
    const keywords = patronNeeds.filter((item) => slugify(item.saints) === saint.slug).flatMap((item) => [item.need, ...item.keywords]);
    entries.push({
      id: `patron:${saint.slug}`,
      name: saint.name,
      month: null,
      day: null,
      line: saint.needs[0]?.note,
      slug: saint.slug,
      search: saint.search,
      haystack: [saint.name, saint.search, ...keywords].join(" ").toLowerCase(),
    });
  }

  // A Western saint with a patron page gives it the feast and the line of the life.
  for (const saint of WESTERN_SAINTS) {
    const existing = sameSaint(saint.name, entries);
    if (existing && (existing.month === null || (existing.month === saint.month && existing.day === saint.day))) {
      existing.line = saint.line;
      existing.month = saint.month;
      existing.day = saint.day;
      existing.haystack += ` ${saint.region} ${saint.search}`.toLowerCase();
      continue;
    }
    entries.push({
      id: `west:${slugify(saint.name)}`,
      name: saint.name,
      month: saint.month,
      day: saint.day,
      line: saint.line,
      search: saint.search,
      haystack: [saint.name, saint.search, saint.region].join(" ").toLowerCase(),
    });
  }

  // A name-day saint gives its feast to the same saint's entry. Feasts of an event in a saint's life (a Nativity, a
  // Dormition, a Synaxis) stay entries of their own.
  for (const entry of nameDaySaints) {
    const event = /^(nativity|dormition|synaxis)\b|\(synaxis\)/i.test(entry.name);
    const fits = (saint: LibrarySaint) => saint.month === null || (saint.month === entry.month && saint.day === entry.day);
    const existing = event ? null : sameSaint(entry.name, entries, entry.also);
    // A feast kept for two saints together (Peter and Paul) gives its date to each of them.
    const together = !event && !existing && /\band\b/i.test(entry.name)
      ? matchingEntries(entry.name, entries).map(({ entry: saint }) => saint).filter((saint) => within(distinctiveWords(saint.name), distinctiveWords(entry.name)))
      : [];
    const targets = (existing ? [existing] : together.length > 1 ? together : []).filter(fits);
    if (targets.length) {
      for (const saint of targets) {
        saint.month = entry.month;
        saint.day = entry.day;
        saint.haystack += ` ${(entry.also ?? []).join(" ")}`.toLowerCase();
      }
      continue;
    }
    entries.push({
      id: `nameday:${slugify(entry.name)}:${entry.month}-${entry.day}`,
      name: entry.name,
      month: entry.month,
      day: entry.day,
      search: entry.name.replace(/\([^)]*\)/g, "").replace(/^(St\.|Saint)\s+/, "").trim(),
      haystack: [entry.name, ...(entry.also ?? [])].join(" ").toLowerCase(),
    });
  }

  // A patron saint kept only by feasts of events in his life (the Forerunner: his Synaxis and his Nativity) has no date
  // of his own, so those feasts open his page and show his icon.
  const undated = entries.filter((saint) => saint.slug && saint.month === null);
  for (const entry of entries) {
    if (entry.slug || !entry.id.startsWith("nameday:") || !/^(nativity|dormition|synaxis)\b|\(synaxis\)/i.test(entry.name)) continue;
    const own = distinctiveWords(entry.name.replace(/^(nativity|dormition|synaxis)\s+of\s+/i, ""));
    const pages = undated.filter((saint) => within(own, distinctiveWords(`${saint.name} ${saint.search}`)));
    if (pages.length === 1) entry.slug = pages[0].slug;
  }

  library = entries;
  return library;
}

/** The patron-list saint a stored patron's name stands for, so a card can open that saint's page. */
export function librarySaintFor(name: string): LibrarySaint | null {
  return sameSaint(name, saintLibrary());
}

function scoreLibrarySaint(saint: LibrarySaint, query: string) {
  const tokens = tokenizeSaintQuery(query);
  if (!tokens.length) return 0;
  const normalizedQuery = normalizeName(query);
  const normalizedName = normalizeName(saint.name);
  let score = normalizedName.includes(normalizedQuery) ? 8 : 0;
  for (const token of tokens) if (saint.haystack.includes(token)) score += 2;
  return score;
}

function compareDates(a: BrowsedSaint, b: BrowsedSaint) {
  if (a.date && b.date) return a.date.getMonth() - b.date.getMonth() || a.date.getDate() - b.date.getDate() || a.name.localeCompare(b.name);
  if (a.date) return -1;
  if (b.date) return 1;
  return a.name.localeCompare(b.name);
}

/**
 * The saints the browser lists: every saint in the library, those for one month (1 to 12, by the civil date the feast
 * falls on in the person's calendar), or those matching a search. A search also finds the saints of today's calendar
 * and of the days saved on this device, which the library may not hold.
 */
export function browseSaints(params: {
  query: string;
  month: number | null;
  calendar: CalendarMode;
  year: number;
  currentDaily?: { dateKey: string; calendarMode: CalendarMode; saints: string[]; sourceUrl: string };
  /** The OCA's saints (public/saints/oca/index.json), searched once loaded. */
  oca?: OcaIndexEntry[];
}): BrowsedSaint[] {
  const query = params.query.trim();
  const withDates: BrowsedSaint[] = saintLibrary().map((saint) => ({
    ...saint,
    date: saint.month && saint.day ? fixedDate(params.year, saint.month, saint.day, params.calendar) : null,
  }));
  const inMonth = (saint: BrowsedSaint) => !params.month || (saint.date ? saint.date.getMonth() + 1 === params.month : false);

  if (!query) return withDates.filter(inMonth).sort(compareDates);

  const ranked = withDates
    .map((saint) => ({ saint, score: scoreLibrarySaint(saint, query) }))
    .filter((item) => item.score > 0 && inMonth(item.saint))
    .sort((a, b) => b.score - a.score || compareDates(a.saint, b.saint));
  const scored = ranked.map((item) => item.saint);
  // Saints whose name holds the whole search; the rest share only some of its words.
  const close = new Set(ranked.filter((item) => item.score >= 8).map((item) => item.saint.id));

  const known = new Set(scored.map((saint) => normalizeName(saint.name)));
  const fromCalendar = searchLocalSaintNames(query, params.currentDaily)
    .filter((item) => item.source !== "patron" && !known.has(normalizeName(item.name)))
    .map<BrowsedSaint>((item) => {
      const date = item.dateKey ? new Date(`${item.dateKey}T00:00:00`) : null;
      return {
        id: `${item.source}:${item.dateKey ?? ""}:${item.name}`,
        name: item.name,
        month: null,
        day: null,
        search: item.name,
        haystack: item.name.toLowerCase(),
        date: date && !Number.isNaN(date.getTime()) ? date : null,
        today: item.source === "today",
        dateKey: item.dateKey,
      };
    })
    .filter((saint) => !params.month || (saint.date ? saint.date.getMonth() + 1 === params.month : false));

  for (const saint of fromCalendar) known.add(normalizeName(saint.name));
  const fromOca = params.oca
    ? searchOcaIndex(params.oca, query)
        .filter((entry) => !known.has(normalizeName(entry[1])))
        .map<BrowsedSaint>(([id, name, key]) => {
          const [month, day] = key.split("-").map(Number);
          return {
            id: `oca:${id}`,
            name,
            month,
            day,
            search: name,
            haystack: name.toLowerCase(),
            date: fixedDate(params.year, month, day, params.calendar),
            ocaId: id,
          };
        })
        .filter(inMonth)
    : [];

  // An OCA saint whose title holds the whole search comes before library saints that share only a word of it.
  const phrase = normalizeName(plainWords(query));
  const ocaClose = fromOca.filter((saint) => normalizeName(plainWords(saint.name)).includes(phrase));
  const ocaRest = fromOca.filter((saint) => !ocaClose.includes(saint));
  return [
    ...scored.filter((saint) => close.has(saint.id)),
    ...ocaClose,
    ...scored.filter((saint) => !close.has(saint.id)),
    ...fromCalendar,
    ...ocaRest,
  ];
}

function plainWords(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "");
}

/**
 * The OCA saints whose title holds every word of the search (accents ignored), the closest first: the whole search
 * in the title, then the shorter title.
 */
export function searchOcaIndex(index: OcaIndexEntry[], query: string, limit = 40): OcaIndexEntry[] {
  const tokens = tokenizeSaintQuery(plainWords(query));
  if (!tokens.length) return [];
  const phrase = normalizeName(plainWords(query));
  return index
    .map((entry) => ({ entry, title: plainWords(entry[1]) }))
    .filter(({ title }) => tokens.every((token) => title.includes(token)))
    .map(({ entry, title }) => ({ entry, score: (normalizeName(title).includes(phrase) ? 10 : 0) - title.length / 200 }))
    .sort((a, b) => b.score - a.score || a.entry[2].localeCompare(b.entry[2]))
    .slice(0, limit)
    .map(({ entry }) => entry);
}
