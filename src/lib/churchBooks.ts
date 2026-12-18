import { useEffect, useState } from "react";
import type { BookPrayer, BookSection } from "@/content/churchBooks/types";

// The prayers from the four church prayer books (src/content/churchBooks), loaded only when a screen shows them, so
// the first visit does not carry their texts. The Western books load only for those who pray the Western Rite.

let eastern: Promise<BookPrayer[]> | null = null;
let western: Promise<BookPrayer[]> | null = null;

function loadEastern() {
  eastern ??= Promise.all([import("@/content/churchBooks/stTikhon"), import("@/content/churchBooks/terryville")]).then(
    ([stTikhon, terryville]) => [...stTikhon.STM_PRAYERS, ...terryville.TERRYVILLE_PRAYERS],
    (error) => {
      eastern = null;
      throw error;
    },
  );
  return eastern;
}

function loadWestern() {
  western ??= Promise.all([import("@/content/churchBooks/stAndrew"), import("@/content/churchBooks/orthodoxRitual")]).then(
    ([stAndrew, ritual]) => [...stAndrew.STANDREW_PRAYERS, ...ritual.RITUAL_PRAYERS],
    (error) => {
      western = null;
      throw error;
    },
  );
  return western;
}

/** Every book prayer: the Eastern books, and the Western books too when asked for. */
export async function loadBookPrayers(withWestern: boolean): Promise<BookPrayer[]> {
  const lists = await Promise.all([loadEastern(), withWestern ? loadWestern() : Promise.resolve([])]);
  return lists.flat();
}

/** The book prayers, once loaded; null while they load. */
export function useBookPrayers(withWestern: boolean): BookPrayer[] | null {
  const [list, setList] = useState<BookPrayer[] | null>(null);
  useEffect(() => {
    let current = true;
    loadBookPrayers(withWestern).then(
      (loaded) => current && setList(loaded),
      () => current && setList([]),
    );
    return () => {
      current = false;
    };
  }, [withWestern]);
  return list;
}

/** A rubric line, which the books' files keep in square brackets: "[thrice]". */
export function isRubricLine(line: string) {
  return /^\[[^\]]*\]$/.test(line.trim());
}

export function rubricText(line: string) {
  return line.trim().slice(1, -1);
}

/** The lines that are prayed, without the rubrics: what a reader says and what the daily prayers show. */
export function prayedLines(lines: string[]) {
  return lines.filter((line) => !isRubricLine(line));
}

/** Where each book prayer is shown in the prayer book: the accordion part (its value in PrayerBook) and its name. */
export function bookPrayerPlace(prayer: BookPrayer): { section: string; part: string; tab?: string } {
  if (prayer.westernOnly) return { section: "western", part: "Western prayers" };
  const places: Partial<Record<BookSection, { section: string; part: string; tab?: string }>> = {
    morning: { section: "morning", part: "Morning" },
    "hours-of-day": { section: "day", part: "Through the day" },
    table: { section: "meals", part: "Meals" },
    "before-sleep": { section: "night", part: "Night" },
    "saints-angels": { section: "saints", part: "Saints and intercessions" },
    theotokos: { section: "saints", part: "Saints and intercessions" },
    "communion-before": { section: "", part: "Holy Communion", tab: "communion" },
    "communion-after": { section: "", part: "Holy Communion", tab: "communion" },
  };
  return places[prayer.section] ?? { section: "occasions", part: "Occasions and needs" };
}
