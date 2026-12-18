export type BibleBook = {
  id: string;
  /** Display name (OSB-style where applicable) */
  name: string;
  testament: "OT" | "NT";
  /** Chapters in the book. Where the sources number it differently (Psalm 151, the Greek Esther and Daniel, Joel,
      Malachi), the larger count, so no chapter a source has is out of reach; a missing one shows the reader's
      empty state. */
  chapters: number;
  /** Name to use with external text sources (e.g. bible-api.com). Defaults to `name`. */
  apiName?: string;
  /** If set, forces which translation id to use on bible-api.com */
  forceTranslation?: "dra";
  /** If true, indicates the book is part of the Orthodox Study Bible canon beyond the standard Protestant 66 */
  deuterocanon?: boolean;
};

// The book list follows the Orthodox Study Bible, but its text (LXX-based OT, NKJV NT) is under copyright, so the
// text comes from public sources. The extra Orthodox books use the Douay-Rheims where bible-api.com has it.

export const BIBLE_BOOKS: BibleBook[] = [
  // Pentateuch
  { id: "gen", name: "Genesis", chapters: 50, testament: "OT" },
  { id: "exo", name: "Exodus", chapters: 40, testament: "OT" },
  { id: "lev", name: "Leviticus", chapters: 27, testament: "OT" },
  { id: "num", name: "Numbers", chapters: 36, testament: "OT" },
  { id: "deu", name: "Deuteronomy", chapters: 34, testament: "OT" },

  // History
  { id: "jos", name: "Joshua", chapters: 24, testament: "OT" },
  { id: "jdg", name: "Judges", chapters: 21, testament: "OT" },
  { id: "rut", name: "Ruth", chapters: 4, testament: "OT" },

  // OSB naming for the Kings/Kingdoms (maps to common English names for API)
  { id: "1kg", name: "1 Kingdoms", apiName: "1 Samuel", chapters: 31, testament: "OT" },
  { id: "2kg", name: "2 Kingdoms", apiName: "2 Samuel", chapters: 24, testament: "OT" },
  { id: "3kg", name: "3 Kingdoms", apiName: "1 Kings", chapters: 22, testament: "OT" },
  { id: "4kg", name: "4 Kingdoms", apiName: "2 Kings", chapters: 25, testament: "OT" },

  { id: "1ch", name: "1 Chronicles", chapters: 29, testament: "OT" },
  { id: "2ch", name: "2 Chronicles", chapters: 36, testament: "OT" },

  // Ezra/Nehemiah and Orthodox additions
  { id: "1es", name: "1 Esdras", chapters: 10, testament: "OT", deuterocanon: true, forceTranslation: "dra" },
  { id: "2es", name: "2 Esdras", apiName: "Ezra", chapters: 10, testament: "OT" },
  { id: "neh", name: "Nehemiah", chapters: 13, testament: "OT" },

  { id: "tob", name: "Tobit", chapters: 14, testament: "OT", deuterocanon: true, forceTranslation: "dra" },
  { id: "jdth", name: "Judith", chapters: 16, testament: "OT", deuterocanon: true, forceTranslation: "dra" },
  { id: "est", name: "Esther", chapters: 16, testament: "OT" },

  // Maccabees (OSB includes 1–3 Maccabees)
  { id: "1ma", name: "1 Maccabees", chapters: 16, testament: "OT", deuterocanon: true, forceTranslation: "dra" },
  { id: "2ma", name: "2 Maccabees", chapters: 15, testament: "OT", deuterocanon: true, forceTranslation: "dra" },
  { id: "3ma", name: "3 Maccabees", chapters: 7, testament: "OT", deuterocanon: true, forceTranslation: "dra" },

  // Wisdom
  { id: "job", name: "Job", chapters: 42, testament: "OT" },
  { id: "psa", name: "Psalms", chapters: 151, testament: "OT" },
  { id: "pro", name: "Proverbs", chapters: 31, testament: "OT" },
  { id: "ecc", name: "Ecclesiastes", chapters: 12, testament: "OT" },
  { id: "sng", name: "Song of Songs", apiName: "Song of Solomon", chapters: 8, testament: "OT" },
  { id: "wis", name: "Wisdom", apiName: "Wisdom of Solomon", chapters: 19, testament: "OT", deuterocanon: true, forceTranslation: "dra" },
  { id: "sir", name: "Sirach", apiName: "Ecclesiasticus", chapters: 51, testament: "OT", deuterocanon: true, forceTranslation: "dra" },

  // Prophets
  { id: "isa", name: "Isaiah", chapters: 66, testament: "OT" },
  { id: "jer", name: "Jeremiah", chapters: 52, testament: "OT" },
  { id: "bar", name: "Baruch", chapters: 6, testament: "OT", deuterocanon: true, forceTranslation: "dra" },
  { id: "lam", name: "Lamentations", chapters: 5, testament: "OT" },
  { id: "ezk", name: "Ezekiel", chapters: 48, testament: "OT" },
  { id: "dan", name: "Daniel", chapters: 14, testament: "OT" },

  // Minor prophets
  { id: "hos", name: "Hosea", chapters: 14, testament: "OT" },
  { id: "jol", name: "Joel", chapters: 4, testament: "OT" },
  { id: "amo", name: "Amos", chapters: 9, testament: "OT" },
  { id: "oba", name: "Obadiah", chapters: 1, testament: "OT" },
  { id: "jon", name: "Jonah", chapters: 4, testament: "OT" },
  { id: "mic", name: "Micah", chapters: 7, testament: "OT" },
  { id: "nam", name: "Nahum", chapters: 3, testament: "OT" },
  { id: "hab", name: "Habakkuk", chapters: 3, testament: "OT" },
  { id: "zep", name: "Zephaniah", chapters: 3, testament: "OT" },
  { id: "hag", name: "Haggai", chapters: 2, testament: "OT" },
  { id: "zec", name: "Zechariah", chapters: 14, testament: "OT" },
  { id: "mal", name: "Malachi", chapters: 4, testament: "OT" },

  // New Testament
  { id: "mat", name: "Matthew", chapters: 28, testament: "NT" },
  { id: "mrk", name: "Mark", chapters: 16, testament: "NT" },
  { id: "luk", name: "Luke", chapters: 24, testament: "NT" },
  { id: "jhn", name: "John", chapters: 21, testament: "NT" },
  { id: "act", name: "Acts", chapters: 28, testament: "NT" },
  { id: "rom", name: "Romans", chapters: 16, testament: "NT" },
  { id: "1co", name: "1 Corinthians", chapters: 16, testament: "NT" },
  { id: "2co", name: "2 Corinthians", chapters: 13, testament: "NT" },
  { id: "gal", name: "Galatians", chapters: 6, testament: "NT" },
  { id: "eph", name: "Ephesians", chapters: 6, testament: "NT" },
  { id: "php", name: "Philippians", chapters: 4, testament: "NT" },
  { id: "col", name: "Colossians", chapters: 4, testament: "NT" },
  { id: "1th", name: "1 Thessalonians", chapters: 5, testament: "NT" },
  { id: "2th", name: "2 Thessalonians", chapters: 3, testament: "NT" },
  { id: "1ti", name: "1 Timothy", chapters: 6, testament: "NT" },
  { id: "2ti", name: "2 Timothy", chapters: 4, testament: "NT" },
  { id: "tit", name: "Titus", chapters: 3, testament: "NT" },
  { id: "phm", name: "Philemon", chapters: 1, testament: "NT" },
  { id: "heb", name: "Hebrews", chapters: 13, testament: "NT" },
  { id: "jas", name: "James", chapters: 5, testament: "NT" },
  { id: "1pe", name: "1 Peter", chapters: 5, testament: "NT" },
  { id: "2pe", name: "2 Peter", chapters: 3, testament: "NT" },
  { id: "1jn", name: "1 John", chapters: 5, testament: "NT" },
  { id: "2jn", name: "2 John", chapters: 1, testament: "NT" },
  { id: "3jn", name: "3 John", chapters: 1, testament: "NT" },
  { id: "jud", name: "Jude", chapters: 1, testament: "NT" },
  { id: "rev", name: "Revelation", chapters: 22, testament: "NT" },
];

export function getBookByName(name: string) {
  return BIBLE_BOOKS.find((b) => b.name === name);
}

/** The last chapter of a book, or undefined for a name not in the list. */
export function lastChapter(name: string) {
  return getBookByName(name)?.chapters;
}
