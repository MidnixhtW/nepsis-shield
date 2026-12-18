import { format } from "date-fns";
import type { DailyData, OrthocalReading } from "@/lib/orthocal";

export type VerseOfDay = {
  /** One verse of the day's reading, exactly as the calendar gives it. */
  text: string;
  /** "Luke 13:11", from the reading's own book name and verse number. */
  reference: string;
  /** Which reading it comes from. */
  source: "Gospel" | "Epistle";
};

// A verse that reads on its own: it opens a sentence and closes one. A leading quotation mark is allowed.
const OPENS = /^["'\u2018\u201C(]?[A-Z]/;
const CLOSES = /[.!?]["'\u2019\u201D)]?$/;
const MIN = 30;
const MAX = 200;

function clean(text?: string) {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

function bookName(reading: OrthocalReading, fallback?: string) {
  return clean(reading.display ?? reading.short_display).replace(/\s*\d+[.:].*$/, "").trim() || fallback || "";
}

// The same number for the whole day, so the verse does not change while the day lasts.
function daySeed(date: Date) {
  const key = format(date, "yyyy-MM-dd");
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

function pick(reading: OrthocalReading | undefined, source: VerseOfDay["source"], date: Date): VerseOfDay | undefined {
  const verses = (reading?.passage ?? [])
    .map((p) => ({ ...p, text: clean(p.content) }))
    .filter((p) => p.text && p.chapter && p.verse);
  if (!reading || !verses.length) return undefined;
  const whole = verses.filter((p) => p.text.length >= MIN && p.text.length <= MAX && OPENS.test(p.text) && CLOSES.test(p.text));
  if (!whole.length) return undefined;
  // Today's readings card further down already opens with the first verse, so prefer any other.
  const pool = whole.length > 1 ? whole.filter((p) => p !== verses[0]) : whole;
  const verse = pool[daySeed(date) % pool.length];
  const book = bookName(reading, verse.book);
  if (!book) return undefined;
  return { text: verse.text, reference: `${book} ${verse.chapter}:${verse.verse}`, source };
}

/**
 * One whole verse from today's Gospel, or from the Epistle when there is no Gospel text, word for word from the
 * calendar the app has already saved. Undefined when neither has a verse that reads on its own.
 */
export function verseOfDay(data: DailyData | undefined): VerseOfDay | undefined {
  if (!data) return undefined;
  const gospel = data.readings.gospel;
  if (gospel?.passage?.some((p) => clean(p.content))) return pick(gospel, "Gospel", data.date);
  return pick(data.readings.epistle, "Epistle", data.date);
}
