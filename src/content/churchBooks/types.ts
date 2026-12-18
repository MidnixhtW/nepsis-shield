// Prayers from four books the app uses with the blessing of the churches that publish them.
// Each text is copied word for word from its book; only line breaks from the printed page are joined.
import type { ServiceText } from "../services/types";

export type ChurchBookId = "stm-2019" | "terryville-2014" | "st-andrew-1996" | "orthodox-ritual-2016";

export const CHURCH_BOOKS: Record<ChurchBookId, { title: string; publisher: string; credit: string }> = {
  "stm-2019": {
    title: "Prayers for Morning, Day and Night",
    publisher: "St. Tikhon's Monastery Press, 2019",
    credit:
      "From Prayers for Morning, Day and Night, excerpted from Orthodox Christian Prayers (St. Tikhon's Monastery Press, 2019), used with permission.",
  },
  "terryville-2014": {
    title: "A Book of Prayers",
    publisher: "Sts. Cyril and Methodius Orthodox Church, Terryville, Connecticut, 2014",
    credit: "From A Book of Prayers, Sts. Cyril and Methodius Orthodox Church, Terryville, Connecticut, 2014, used with permission.",
  },
  "st-andrew-1996": {
    title: "Saint Andrew Service Book",
    publisher: "Antiochian Orthodox Christian Archdiocese of North America, 1996",
    credit: "From the Saint Andrew Service Book (Antiochian Orthodox Christian Archdiocese, 1996), used with permission.",
  },
  "orthodox-ritual-2016": {
    title: "Orthodox Ritual",
    publisher: "Western Rite Vicariate, Antiochian Orthodox Christian Archdiocese, 2016",
    credit: "From the Orthodox Ritual of the Antiochian Western Rite Vicariate (2016 printing), used with permission.",
  },
};

/** Where a prayer belongs in the app. The integrator maps each to a place in the prayer book. */
export type BookSection =
  | "morning"
  | "hours-of-day"
  | "table"
  | "before-sleep"
  | "occasions" // needs and states of life: work, travel, study, marriage, trouble, enemies, the departed
  | "saints-angels"
  | "theotokos"
  | "seasons"
  | "communion-before"
  | "communion-after"
  | "departed"
  | "western-occasions"
  | "western-communion"
  | "litany";

export type BookPrayer = {
  /** Stable kebab-case id, unique across all church books, prefixed with the book: "terryville-before-travel". */
  id: string;
  title: string;
  section: BookSection;
  /** One string per paragraph or line as printed. Rubrics in their own line, wrapped in square brackets: "[Thrice.]". */
  lines: string[];
  book: ChurchBookId;
  /** Printed page number in the book, for checking. */
  page: number;
  /** Western Rite texts are shown only to people who pray the Western Rite. */
  westernOnly?: boolean;
  /** For a saint's prayer: the saint's id in SAINT_PRAYERS (src/content/prayerBookTexts.ts), when there is one. */
  saintId?: string;
};

/** A longer office with parts, responses and rubrics, shown in the services reader. */
export type BookService = {
  id: string;
  title: string;
  when: string;
  summary: string;
  minutes: string;
  book: ChurchBookId;
  pages: string;
  westernOnly?: boolean;
  text: ServiceText;
};
