// The lives, troparia and kontakia of the Orthodox Church in America (oca.org), used with permission. The data is built
// by scripts/oca/build-saints.py into public/saints/oca: one file per day of the Church calendar ("01-01.json") and a
// small index for search. The files are not part of the build's offline download (they are large); the service worker
// keeps each day the first time it is opened.

/** A piece of a paragraph: plain text, a link to another saint's page here, or italic or superscript text. */
export type OcaRun = string | { text: string; link?: string; em?: boolean; sup?: boolean };

export type OcaHymn = { kind: string; tone?: string; note?: string; lines: string[] };

export type OcaSaint = {
  id: string;
  slug: string;
  title: string;
  /** The Church-calendar date, "MM-DD". */
  date: string;
  life: OcaRun[][];
  hymns: OcaHymn[];
  /** The life has not been added yet: the title and any hymns only. */
  lifePending?: boolean;
};

export type OcaDay = { date: string; saints: OcaSaint[] };

/** [id, title, "MM-DD"] */
export type OcaIndexEntry = [string, string, string];

export const OCA_CREDIT = "Lives, troparia and kontakia from the Orthodox Church in America, oca.org, used with permission.";

const DAY_KEY = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function isOcaDayKey(key: string | undefined): key is string {
  return Boolean(key && DAY_KEY.test(key));
}

/** "01-01" for a month (1 to 12) and day. */
export function ocaDayKey(month: number, day: number) {
  return `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function ocaDayKeyOf(date: Date) {
  return ocaDayKey(date.getMonth() + 1, date.getDate());
}

export function ocaSaintPath(id: string) {
  return `/saints/oca/${id}`;
}

export function ocaDayPath(key: string) {
  return `/saints/oca/day/${key}`;
}

/** The saint's life on oca.org, at the address the pages were saved from. */
export function ocaWebUrl(saint: Pick<OcaSaint, "id" | "slug" | "date">) {
  const [month, day] = saint.date.split("-");
  return `https://www.oca.org/saints/lives/2028/${month}/${day}/${saint.id}-${saint.slug}`;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return (await response.json()) as T;
}

export function fetchOcaDay(key: string) {
  return getJson<OcaDay>(`/saints/oca/${key}.json`);
}

export function fetchOcaIndex() {
  return getJson<OcaIndexEntry[]>("/saints/oca/index.json");
}

/**
 * Patron saints with a page here whose OCA life is known by its OCA number: each number comes from an oca.org link
 * the app already had (the prayer book's troparion links and the Synaxis of the Archangel Michael), checked against
 * the saint the link names. Saints not listed keep the search on oca.org.
 */
export const OCA_LIFE_FOR_GUIDE_SAINT: Record<string, string> = {
  "archangel-michael": "103244",
  "alexis-toth": "101300",
  "basil-the-great": "100003",
  "catherine-of-alexandria": "103382",
  "demetrios-of-thessalonica": "103059",
  "elizabeth-the-new-martyr": "101915",
  "george-the-greatmartyr": "101184",
  "herman-of-alaska": "103530",
  "innocent-of-alaska": "100954",
  "john-the-forerunner": "100109",
  "luke-the-surgeon-of-crimea": "100476",
  "mary-magdalene": "102070",
  "mary-of-egypt": "100963",
  "nektarios-of-aegina": "103251",
  "nicholas-the-wonderworker": "103484",
  "raphael-of-brooklyn": "100610",
  "seraphim-of-sarov": "100008",
  "silouan-the-athonite": "102722",
  "the-three-holy-hierarchs": "100350",
  "xenia-of-petersburg": "100297",
};
