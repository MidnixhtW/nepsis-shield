import type { Psalm } from "@/content/churchBooks/standrewPsalter";

// The Psalter of the Saint Andrew Service Book, for the Western Rite. Its 320 KB of text load only when it is opened
// or searched, never with the first visit.

let psalter: Promise<Psalm[]> | null = null;

export function loadPsalter(): Promise<Psalm[]> {
  psalter ??= import("@/content/churchBooks/standrewPsalter").then(
    (module) => module.default,
    (error) => {
      psalter = null;
      throw error;
    },
  );
  return psalter;
}

export function psalmTitle(psalm: Pick<Psalm, "number">) {
  return `Psalm ${psalm.number}`;
}

/** A psalm, or the verses of Psalm 119 that one office says, as listed under that office. */
export type PsalterReading = { psalm: Psalm; from: number; to: number; heading?: string };
export type PsalterOffice = { section: string; readings: PsalterReading[] };

/** The sixty offices of the thirty days, as printed: each psalm under its day, and Psalm 119 split where a day begins in it. */
export function psalterOffices(psalms: Psalm[]): PsalterOffice[] {
  const offices: PsalterOffice[] = [];
  const add = (section: string, reading: PsalterReading) => {
    const last = offices.at(-1);
    if (last && last.section === section) last.readings.push(reading);
    else offices.push({ section, readings: [reading] });
  };
  for (const psalm of psalms) {
    const lastVerse = psalm.verses.at(-1)?.n ?? 1;
    const starts = (psalm.parts ?? []).filter((part) => part.daySection);
    let section = psalm.daySection ?? offices.at(-1)?.section ?? "";
    let from = 1;
    let heading = psalm.parts?.[0]?.heading;
    for (const part of starts) {
      add(section, { psalm, from, to: part.startVerse - 1, heading });
      section = part.daySection!;
      from = part.startVerse;
      heading = part.heading;
    }
    add(section, { psalm, from, to: lastVerse, ...(starts.length ? { heading } : {}) });
  }
  return offices;
}

/** The day of the Psalter for a date: the day of the month, and the thirtieth day again on the thirty-first. */
export function psalterDay(date: Date) {
  return Math.min(date.getDate(), 30);
}
