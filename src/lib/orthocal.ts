import { fetchJsonCached } from "@/lib/privacyFetch";
import { readOfflineDay, saveOfflineDay } from "@/lib/offlineDays";
import type { CalendarMode } from "@/lib/settings";
import { orthocalCalendar } from "@/lib/fastingSeasons";

export type OrthocalPassage = {
  book?: string;
  chapter?: number;
  verse?: number;
  content?: string;
  paragraph_start?: boolean;
};

export type OrthocalReading = {
  /** Where the reading is read: "Epistle", "Gospel", "Matins Gospel", "Vespers". */
  source?: string;
  display?: string;
  short_display?: string;
  description?: string;
  passage?: OrthocalPassage[];
};

export type OrthocalDay = {
  fast_level?: number;
  fast_level_desc?: string;
  fast_exception?: string;
  fast_exception_desc?: string;
  saints?: string[];
  /** The day's main commemorations (e.g. Greatmartyr George); not repeated in `saints`. */
  feasts?: string[];
  /** Lives of the day's saints, as HTML (orthocal's commemoration stories). */
  stories?: Array<{ title?: string; story?: string }>;
  readings?: OrthocalReading[];
  abbreviated_reading_indices?: number[];

  // Present in some Orthocal responses; treated as optional.
  /** The day's names in the Church year ("Friday of the 31st Week after Pentecost"). */
  titles?: string[];
  summary_title?: string;
  tone?: number;
  tone_desc?: string;
};

export type DailyData = {
  date: Date;
  calendarMode: CalendarMode;
  /** The day's name in the Church year, as the calendar gives it, when it gives one. */
  title?: string;
  cache?: { savedAt: number; stale: boolean };
  fasting: {
    level: number;
    description: string;
    exception?: string;
  };
  saints: string[];
  /** The day's saints' lives as plain paragraphs, from the saved day, so they read offline too. */
  lives: SaintLife[];
  readings: {
    epistle?: OrthocalReading;
    gospel?: OrthocalReading;
    others: OrthocalReading[];
  };
  tone?: {
    value?: number;
    description?: string;
  };
  sources: {
    ocaDailyUrl: string;
    orthocalApiUrl: string;
  };
};

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function buildOcaDailyUrl(date: Date) {
  const yyyy = date.getFullYear();
  const mm = pad2(date.getMonth() + 1);
  const dd = pad2(date.getDate());
  return `https://www.oca.org/readings/daily/${yyyy}/${mm}/${dd}`;
}

export function buildOrthocalApiUrl(date: Date, mode: CalendarMode) {
  // Orthocal offers both /gregorian and /julian endpoints.
  const yyyy = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return `https://orthocal.info/api/${orthocalCalendar(mode)}/${yyyy}/${m}/${d}/`;
}

function isEpistle(r?: OrthocalReading) {
  const hay = `${r?.description ?? ""} ${r?.display ?? ""}`.toLowerCase();
  return (
    hay.includes("epistle") ||
    hay.includes("corinth") ||
    hay.includes("romans") ||
    hay.includes("galatians") ||
    hay.includes("ephesians") ||
    hay.includes("philippians") ||
    hay.includes("colossians") ||
    hay.includes("thessalonians") ||
    hay.includes("timothy") ||
    hay.includes("titus") ||
    hay.includes("philemon") ||
    hay.includes("hebrews") ||
    hay.includes("acts") ||
    hay.includes("peter") ||
    hay.includes("james") ||
    hay.includes("john") ||
    hay.includes("jude")
  );
}

function isGospel(r?: OrthocalReading) {
  const hay = `${r?.description ?? ""} ${r?.display ?? ""}`.toLowerCase();
  return (
    hay.includes("gospel") ||
    hay.includes("matthew") ||
    hay.includes("mark") ||
    hay.includes("luke") ||
    hay.includes("john")
  );
}

function extractPrimaryReadings(day: OrthocalDay): {
  epistle?: OrthocalReading;
  gospel?: OrthocalReading;
  others: OrthocalReading[];
} {
  const readings = day.readings ?? [];
  const primary = (day.abbreviated_reading_indices ?? [])
    .map((i) => readings[i])
    .filter(Boolean) as OrthocalReading[];

  const pool = primary.length ? primary : readings;

  const epistle = pool.find(isEpistle) ?? readings.find(isEpistle);
  const gospel = pool.find(isGospel) ?? readings.find(isGospel);

  const others = readings.filter((r) => r !== epistle && r !== gospel);

  return { epistle, gospel, others };
}

export async function fetchDailyData(date: Date, mode: CalendarMode = "gregorian", forceRefresh = false): Promise<DailyData> {
  const orthocalApiUrl = buildOrthocalApiUrl(date, mode);
  let cache: DailyData["cache"];
  // A stored day (see offlineDays.ts) opens instantly, with or without signal. Fresh copies are fetched in the
  // background by fillOfflineWindow, so only a missing day, or "Try again", waits on the network.
  const stored = forceRefresh ? undefined : await readOfflineDay<OrthocalDay>(mode, date);
  let day: OrthocalDay;
  if (stored) {
    day = stored.day;
    cache = { savedAt: stored.savedAt, stale: false };
  } else {
    try {
      day = await fetchJsonCached<OrthocalDay>(orthocalApiUrl, { signal: AbortSignal.timeout(6000) });
      void saveOfflineDay(mode, date, day);
    } catch (error) {
      const fallback = await readOfflineDay<OrthocalDay>(mode, date);
      if (!fallback) throw error;
      day = fallback.day;
      cache = { savedAt: fallback.savedAt, stale: true };
    }
  }

  const fastingLevel = day.fast_level ?? 0;
  const fastingDesc = day.fast_level_desc?.trim() || "No fast";
  // Orthocal can attach an allowance ("Fish, Wine and Oil are Allowed") to non-fasting days; it only means something during a fast.
  const fastingException = fastingLevel > 0 ? day.fast_exception_desc?.trim() || undefined : undefined;

  const toneValue = typeof day.tone === "number" ? day.tone : undefined;
  const toneDesc = day.tone_desc?.trim() || undefined;

  return {
    date,
    calendarMode: mode,
    title: (day.titles ?? []).map((name) => name?.trim()).find(Boolean) || day.summary_title?.trim() || undefined,
    cache,
    fasting: {
      level: fastingLevel,
      description: fastingDesc,
      exception: fastingException,
    },
    // Orthocal lists the day's main commemorations under `feasts`, so lead with them.
    saints: Array.from(new Set([...(day.feasts ?? []), ...(day.saints ?? [])].map((name) => name.trim()).filter(Boolean))),

    lives: saintLives(day.stories),
    readings: extractPrimaryReadings(day),
    tone: toneValue || toneDesc ? { value: toneValue, description: toneDesc } : undefined,
    sources: {
      ocaDailyUrl: buildOcaDailyUrl(date),
      orthocalApiUrl,
    },
  };
}

export type SaintLife = { title: string; paragraphs: string[] };

/**
 * Turns orthocal's story HTML into plain paragraphs. The HTML is parsed, never inserted into the page: only the text of
 * each block survives, so no markup, link or script from the source can reach the app.
 */
export function saintLives(stories: OrthocalDay["stories"]): SaintLife[] {
  if (!Array.isArray(stories) || typeof DOMParser === "undefined") return [];
  const parser = new DOMParser();
  return stories
    .map((entry) => {
      const title = (entry?.title ?? "").replace(/\s+/g, " ").trim();
      const doc = parser.parseFromString(entry?.story ?? "", "text/html");
      const blocks = Array.from(doc.body.querySelectorAll("p, li"));
      const texts = (blocks.length ? blocks : [doc.body]).map((node) => (node.textContent ?? "").replace(/\s+/g, " ").trim());
      return { title, paragraphs: texts.filter((text) => text.length > 0) };
    })
    .filter((life) => life.title && life.paragraphs.length)
    .slice(0, 8);
}

export function readingText(reading?: OrthocalReading, maxChars = 900) {
  const raw = (reading?.passage ?? [])
    .map((p) => p.content)
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!raw) return "";
  if (!Number.isFinite(maxChars)) return raw;
  if (raw.length <= maxChars) return raw;
  return raw.slice(0, maxChars - 1).trimEnd() + "…";
}