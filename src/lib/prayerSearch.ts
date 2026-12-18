import { useCallback, useEffect, useState } from "react";
import { DESTINATIONS } from "@/lib/destinations";
import { helpItems, targetPath } from "@/lib/shieldTriggers";
import { responderModeLabels } from "@/lib/responderMode";
import { useSettings } from "@/hooks/useSettings";
import { bookPrayerPlace, loadBookPrayers } from "@/lib/churchBooks";
import { loadPsalter, psalmTitle } from "@/lib/psalter";

// One search for the whole app, used by the field on Pray and by the menu. It finds places (destinations), the
// prayers in the prayer book, the Help choices with Psalm 90, and the Life and service guide. Places and Help are
// small and load at once; the prayer book and the guide load the first time a search field is focused.
export type SearchEntry = {
  /** Unique key. */
  id: string;
  /** The name shown on the row. */
  title: string;
  /** One short line saying where it is. */
  where: string;
  /** In-app link the row opens. */
  to: string;
  /** Other words people might type. */
  keywords?: string;
  /** Only shown to those who pray the Western Rite, as in the prayer book. */
  westernOnly?: boolean;
  /** Kept from Eastern Catholics: a saint only the Orthodox Church venerates. */
  orthodoxOnly?: boolean;
};

export const MAX_RESULTS = 12;

/** The name a prayer block in the prayer book is found by: "To one's Patron Saint" becomes "to-ones-patron-saint". */
export function prayerAnchor(title: string) {
  return normalize(title).trim().replace(/\s+/g, "-");
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ");
}

const prayerBookLink = (section: string, title?: string) =>
  `/pray?tab=prayers&section=${section}${title ? `&find=${encodeURIComponent(title)}` : ""}`;

// Psalm 90 lives in the Help panel; this link opens the panel with the psalm shown.
export const PSALM_90_LINK = "/pray?help=psalm-90";

const BASE_ENTRIES: SearchEntry[] = [
  ...DESTINATIONS.map((destination) => ({
    id: `place:${destination.to}`,
    title: destination.label,
    where: destination.area,
    to: destination.to,
    keywords: destination.keywords,
  })),
  {
    id: "help:psalm-90",
    title: "Psalm 90, prayer of protection",
    where: "Need help now",
    to: PSALM_90_LINK,
    keywords: "psalm 91 protection danger fear he that dwells help of the highest shelter terror by night noonday soldiers",
  },
  ...helpItems.map((item) => ({
    id: `help:${item.key}`,
    title: item.label,
    where: `Need help now. ${item.line}`,
    to: targetPath(item.target),
    keywords: "help feeling",
  })),
];

// The prayer book's own headings, by the part of the book they are in (the accordion's value in PrayerBook).
const PRAYER_BOOK_PARTS: Array<{ section: string; part: string; prayers: Array<{ title: string; label?: string; keywords?: string }> }> = [
  {
    section: "shared",
    part: "Shared Christian basics",
    prayers: [
      { title: "Common starting prayers", keywords: "lords prayer our father jesus prayer before reading scripture bible" },
      { title: "Common starting prayers", label: "Jesus Prayer", keywords: "lord jesus christ son of god have mercy on me a sinner" },
      { title: "Common starting prayers", label: "The Lord's Prayer", keywords: "our father who art in heaven" },
      { title: "Common starting prayers", label: "Before reading the Holy Scripture", keywords: "bible gospel illumine our hearts" },
      { title: "Repentance", keywords: "confession sin forgive" },
      { title: "Grief and hope", keywords: "sorrow mourning loss death" },
      { title: "Thanksgiving", keywords: "thanks gratitude grateful" },
      { title: "Mercy today", keywords: "kindness attentive" },
      { title: "When I cannot be at Liturgy", keywords: "absent away missing church deployment duty shift sunday" },
    ],
  },
  {
    section: "st-michael",
    part: "St. Michael the Archangel",
    prayers: [
      { title: "Invocation", label: "St. Michael, invocation", keywords: "archangel" },
      { title: "Before watch or duty", label: "St. Michael, before watch or duty", keywords: "archangel shift work patrol" },
      { title: "Protection without hatred", label: "St. Michael, protection without hatred", keywords: "archangel danger" },
    ],
  },
  {
    section: "morning",
    part: "Morning",
    prayers: [
      { title: "Morning Prayers", label: "Morning prayers, to the Holy Trinity", keywords: "having arisen from sleep wake" },
      { title: "To the Father", label: "Morning prayer to the Father", keywords: "morning" },
      { title: "To the Theotokos", label: "Morning prayer to the Theotokos", keywords: "morning mary mother of god" },
      { title: "To the Guardian Angel", keywords: "morning angel" },
      { title: "To one's Patron Saint", keywords: "morning name saint" },
    ],
  },
  {
    section: "evening",
    part: "Evening",
    prayers: [
      { title: "Evening Prayers", label: "Evening prayers", keywords: "have mercy on us o lord" },
      { title: "To the Father", label: "Evening prayer to the Father", keywords: "evening" },
      { title: "To Jesus Christ", label: "Evening prayer to Jesus Christ", keywords: "evening" },
      { title: "To the Holy Spirit", label: "Evening prayer to the Holy Spirit", keywords: "evening" },
      { title: "To the Virgin Theotokos", label: "Evening prayer to the Theotokos", keywords: "evening mary mother of god" },
    ],
  },
  { section: "night", part: "Night", prayers: [{ title: "Before sleep", label: "Prayer before sleep", keywords: "night bedtime" }] },
  {
    section: "meals",
    part: "Meals",
    prayers: [
      { title: "Before meals", label: "Prayer before meals", keywords: "grace food eat blessing" },
      { title: "After meals", label: "Prayer after meals", keywords: "grace food thanks" },
    ],
  },
  { section: "saints", part: "Saints and intercessions", prayers: [{ title: "Short prayers to the Theotokos", keywords: "mary mother of god" }] },
];

// Other names people type for the prayers in Learn by heart.
const BY_HEART_KEYWORDS: Record<string, string> = {
  "heavenly-king": "holy spirit comforter spirit of truth",
  trisagion: "trisagion holy god holy mighty holy immortal",
  "our-father": "our father lords prayer",
  creed: "nicene creed symbol of faith i believe",
  "psalm-50": "psalm 51 have mercy on me o god miserere",
  "psalm-90": "psalm 91 protection",
  "truly-meet": "axion estin theotokos",
  "beneath-compassion": "sub tuum theotokos",
};

// The Western Rite books and the Psalter are only loaded for those who pray the Western Rite.
async function buildFullIndex(withWestern: boolean): Promise<SearchEntry[]> {
  const [{ SAINT_PRAYERS }, { SHARED_PRAYERS, WESTERN_PRAYERS }, { manualEntries, roleSections }, { PRAYERS_TO_LEARN }, { loadBookServices }] =
    await Promise.all([
      import("@/content/prayerBookTexts"),
      import("@/content/sharedPrayers"),
      import("@/content/fieldManual"),
      import("@/content/prayersToLearn"),
      import("@/content/services"),
    ]);
  const [bookPrayers, bookServices, psalter] = withWestern
    ? await Promise.all([loadBookPrayers(true), loadBookServices(), loadPsalter()])
    : [await loadBookPrayers(false), [], []];
  const where = (part: string) => `Prayer texts, ${part}`;
  const book: SearchEntry[] = PRAYER_BOOK_PARTS.flatMap(({ section, part, prayers }) =>
    prayers.map((prayer) => ({
      id: `book:${section}:${prayer.label ?? prayer.title}`,
      title: prayer.label ?? prayer.title,
      where: where(part),
      to: prayerBookLink(section, prayerAnchor(prayer.title)),
      keywords: prayer.keywords,
    })),
  );
  const shared: SearchEntry[] = SHARED_PRAYERS.map((prayer) => ({
    id: `book:shared-prayer:${prayer.id}`,
    title: prayer.title,
    where: where("Shared by Catholics and Orthodox"),
    to: prayerBookLink("catholic-orthodox", prayer.id),
  }));
  const western: SearchEntry[] = [{ id: "litany-of-humility", title: "Litany of Humility" }, ...WESTERN_PRAYERS].map((prayer) => ({
    id: `book:western:${prayer.id}`,
    title: prayer.title,
    where: where("Western prayers"),
    to: prayerBookLink("western", prayer.id),
    westernOnly: true,
  }));
  const saints: SearchEntry[] = SAINT_PRAYERS.map((saint) => ({
    id: `book:saint:${saint.id}`,
    title: saint.title,
    where: where("Saints and intercessions"),
    to: prayerBookLink("saints", saint.id),
    keywords: `${saint.subtitle ?? ""} saint intercession`,
    orthodoxOnly: saint.churches?.includes("orthodox") ?? false,
  }));
  // The prayers from the church prayer books, each in the part of the prayer book (or Holy Communion) it is shown in.
  const churchBooks: SearchEntry[] = bookPrayers.map((prayer) => {
    const place = bookPrayerPlace(prayer);
    const saint = prayer.saintId ? SAINT_PRAYERS.find((item) => item.id === prayer.saintId) : undefined;
    return {
      id: `churchbook:${prayer.id}`,
      title: prayer.title,
      where: saint ? where("Saints and intercessions") : place.tab ? `Pray, ${place.part}` : where(place.part),
      to: saint ? prayerBookLink("saints", saint.id) : place.tab ? `/pray?tab=${place.tab}` : prayerBookLink(place.section, prayer.id),
      westernOnly: prayer.westernOnly,
    };
  });
  const offices: SearchEntry[] = bookServices.map((service) => ({
    id: `service:${service.id}`,
    title: service.title,
    where: "Services",
    to: `/pray?tab=services&service=${service.id}`,
    keywords: service.when,
    westernOnly: service.westernOnly,
  }));
  // Each psalm by number ("Psalm 23") and by its Latin first words.
  const psalms: SearchEntry[] = psalter.map((psalm) => ({
    id: `psalm:${psalm.number}`,
    title: psalmTitle(psalm),
    where: "The Psalter",
    to: `/pray?tab=psalter&psalm=${psalm.number}`,
    keywords: psalm.incipit,
    westernOnly: true,
  }));
  // The core prayers by name ("O Heavenly King", "creed"), each opening its own text in Learn by heart.
  const byHeart: SearchEntry[] = PRAYERS_TO_LEARN.map((prayer) => ({
    id: `byheart:${prayer.id}`,
    title: prayer.title,
    where: "Learn, Learn by heart",
    to: `/learn?tab=byheart&prayer=${prayer.id}`,
    keywords: BY_HEART_KEYWORDS[prayer.id],
  }));
  const guide = "Life and service guide";
  const situations: SearchEntry[] = manualEntries.map((entry) => ({
    id: `guide:${entry.id}`,
    title: entry.title,
    where: `${guide}. ${entry.subtitle}`,
    to: `/field-manual?open=${entry.id}`,
    keywords: entry.id === "morning-watch" ? "duty shift start day" : undefined,
  }));
  const briefs: SearchEntry[] = roleSections.map((section) => ({
    id: `guide:${section.mode}`,
    title: `${responderModeLabels[section.mode]} brief`,
    where: `${guide}, briefs by role`,
    to: `/field-manual?open=${section.mode}`,
    keywords: `${section.title} role brief daily before a shift after a call duty work checklist`,
  }));
  return [...BASE_ENTRIES, ...book, ...byHeart, ...shared, ...western, ...saints, ...churchBooks, ...offices, ...psalms, ...situations, ...briefs];
}

const fullIndex: Partial<Record<"eastern" | "western", SearchEntry[]>> = {};
const loading: Partial<Record<"eastern" | "western", Promise<SearchEntry[]>>> = {};

/** Loads the prayer book and the guide into the index, once. Places and Help stay searchable if loading fails. */
export function loadSearchIndex(western = false): Promise<SearchEntry[]> {
  const key = western ? "western" : "eastern";
  const loaded = fullIndex[key];
  if (loaded) return Promise.resolve(loaded);
  loading[key] ??= buildFullIndex(western).then(
    (entries) => (fullIndex[key] = entries),
    () => {
      delete loading[key];
      return BASE_ENTRIES;
    },
  );
  return loading[key];
}

/** The index as it stands, and a function to load the rest (call it when a search field is focused). */
export function useSearchIndex() {
  const western = useSettings().settings.westernRite;
  const [entries, setEntries] = useState<SearchEntry[]>(() => fullIndex[western ? "western" : "eastern"] ?? BASE_ENTRIES);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!active) return;
    let current = true;
    void loadSearchIndex(western).then((loaded) => {
      if (current) setEntries(loaded);
    });
    return () => {
      current = false;
    };
  }, [active, western]);
  const load = useCallback(() => setActive(true), []);
  return { entries, load };
}

/**
 * Entries whose title, place or keywords contain every word typed, case-insensitive. Titles that match come first:
 * the exact name, then names that start with what was typed, then names holding every word, then names holding some.
 */
export function searchIndex(entries: SearchEntry[], query: string, { westernRite = false, easternCatholic = false } = {}): SearchEntry[] {
  const typed = normalize(query).trim();
  const words = typed.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: Array<{ entry: SearchEntry; score: number; order: number }> = [];
  entries.forEach((entry, order) => {
    if (entry.westernOnly && !westernRite) return;
    if (entry.orthodoxOnly && easternCatholic) return;
    const title = normalize(entry.title).trim();
    const haystack = `${title} ${normalize(entry.where)} ${normalize(entry.keywords ?? "")}`;
    if (!words.every((word) => haystack.includes(word))) return;
    const inTitle = words.filter((word) => title.includes(word)).length;
    const score = title === typed ? 5 : title.startsWith(typed) ? 4 : inTitle === words.length ? 3 : inTitle ? 2 : 1;
    scored.push({ entry, score, order });
  });
  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  const seen = new Set<string>();
  const results: SearchEntry[] = [];
  for (const { entry } of scored) {
    // The same row twice (one place with one name) is shown once.
    const key = `${entry.to}|${entry.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push(entry);
    if (results.length === MAX_RESULTS) break;
  }
  return results;
}
