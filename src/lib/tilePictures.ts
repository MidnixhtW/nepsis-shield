// The pictures on the Pray, Read and Learn tiles and the Me shelves, kept in one place so a place shows the same
// picture wherever it appears.
//
// - Paintings made for Nepsis Shield with ElevenLabs, in public/art/tiles: buildings and books only, never a holy
//   figure, for a few places with no icon of their own. Every holy image is a real historic icon.
// - Public-domain icons from Wikimedia Commons, in public/icons/tiles and public/icons/saints, listed with their
//   credits in public/icons/CREDITS-commons.json. Only an icon listed there is used, so a missing file never shows.
// - Gold marks of objects (a censer, a lamp, a cross), in public/art/icons, on the plate of a place with no picture.

/** The gold marks a plate can carry, as the file names in public/art/icons. */
export type GoldMark =
  | "bell"
  | "bells"
  | "calendar"
  | "candle"
  | "censer"
  | "chalice"
  | "church"
  | "clock"
  | "cross"
  | "gospel"
  | "lamp"
  | "moon"
  | "open-book"
  | "person"
  | "rope"
  | "search"
  | "star"
  | "sun";

export const goldMark = (mark: GoldMark) => `/art/icons/${mark}.webp`;

/** One icon from Commons, as its credit line needs it. */
export type CommonsCredit = {
  /** "tiles" or "saints": the folder under public/icons. */
  kind: "tiles" | "saints";
  slug: string;
  title: string;
  iconographer?: string;
  date?: string;
  license?: string;
  /** The icon's page on Commons. */
  url?: string;
};

type RawEntry = Record<string, unknown>;

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);

function readEntry(entry: RawEntry, kindHint?: string): CommonsCredit | null {
  const file = text(entry.file) ?? text(entry.path) ?? text(entry.local);
  const kind = (text(entry.kind) ?? text(entry.folder) ?? text(entry.type) ?? kindHint ?? (file && /saints\//.test(file) ? "saints" : "tiles")) as string;
  const slug = text(entry.slug) ?? text(entry.key) ?? (file ? file.replace(/^.*\//, "").replace(/\.webp$/, "") : undefined);
  const title = text(entry.title) ?? text(entry.name);
  if (!slug || !title) return null;
  return {
    kind: /saint/.test(kind) ? "saints" : "tiles",
    slug,
    title,
    iconographer: text(entry.iconographer) ?? text(entry.artist) ?? text(entry.author),
    date: text(entry.date) ?? text(entry.year),
    license: text(entry.license) ?? text(entry.licence),
    url: text(entry.url) ?? text(entry.commons) ?? text(entry.commonsUrl) ?? text(entry.page) ?? text(entry.source),
  };
}

// The credits file may not be there yet while icons are being added, so it is read with a glob: no file, no icons.
const files = import.meta.glob<unknown>("../../public/icons/CREDITS-commons.json", { eager: true, import: "default" });

function readCredits(): CommonsCredit[] {
  const raw = Object.values(files)[0];
  if (!raw) return [];
  const out: CommonsCredit[] = [];
  const take = (list: unknown, kind?: string) => {
    if (Array.isArray(list)) {
      for (const item of list) if (item && typeof item === "object") pushEntry(item as RawEntry, kind);
    } else if (list && typeof list === "object") {
      for (const [slug, item] of Object.entries(list as Record<string, unknown>)) {
        if (item && typeof item === "object") pushEntry({ slug, ...(item as RawEntry) }, kind);
      }
    }
  };
  const pushEntry = (entry: RawEntry, kind?: string) => {
    const credit = readEntry(entry, kind);
    if (credit) out.push(credit);
  };
  if (Array.isArray(raw)) take(raw);
  else if (raw && typeof raw === "object") {
    const object = raw as Record<string, unknown>;
    if (object.tiles || object.saints) {
      take(object.tiles, "tiles");
      take(object.saints, "saints");
    } else take(object);
  }
  return out;
}

export const COMMONS_CREDITS: CommonsCredit[] = readCredits();

const commonsTiles = new Set(COMMONS_CREDITS.filter((credit) => credit.kind === "tiles").map((credit) => credit.slug));
const commonsSaints = new Set(COMMONS_CREDITS.filter((credit) => credit.kind === "saints").map((credit) => credit.slug));

// The paintings, by the address of the place they picture: used only until a real picture from Commons arrives.
const PAINTINGS: Record<string, string> = {
  "/learn?tab=parish": "parish",
  "/learn?tab=library": "library",
  "/learn?tab=path": "next-step",
};

// The Commons icons, by the address of the place they picture, best first. Used only once the icon is in the credits
// file; a place whose icons have not arrived shows its gold mark.
const COMMONS_TILES: Record<string, string | string[]> = {
  "/pray?tab=sleep": "sleep",
  "/read?read=plans": "reading-plans",
  "/learn?tab=audio": "audio",
  "/learn?tab=parish": "parish",
  "/learn?tab=library": "library",
  "/learn?tab=path": "next-step",
  "/learn?tab=liturgy": "liturgy",
  "/pray?tab=communion": "mystical-supper",
  "/pray?tab=prep": "confession",
  "/learn?tab=qa": "three-hierarchs",
  "/learn?tab=hymns": "romanos",
  "/philokalia": "anthony",
  "/pray?tab=family": "joachim-anna",
  "/pray?tab=prayers": "deesis",
  "/pray?tab=services": "divine-liturgy",
  "/read?read=daily": "evangelist",
  "/pray?tab=stations": "crucifixion",
  "/learn?tab=serve": "luke",
  "/learn?tab=byheart": "christ-teacher",
};

/** The first of these Commons icons that has arrived, as its address. */
export function commonsTile(slugs: string | string[] | undefined): string | undefined {
  const slug = [slugs ?? []].flat().find((name) => commonsTiles.has(name));
  return slug ? `/icons/tiles/${slug}.webp` : undefined;
}

/** The picture for a place, by its address: a Commons icon when one has arrived, else a painting, else nothing. */
export function pictureFor(to: string): string | undefined {
  const path = to.split("#")[0];
  const icon = commonsTile(COMMONS_TILES[path]);
  if (icon) return icon;
  const painting = PAINTINGS[path];
  if (painting) return `/art/tiles/${painting}.webp`;
  return undefined;
}

/** A saint's own icon from Commons, by the saint's slug, when there is one. */
export function saintIcon(slug: string | undefined): string | undefined {
  return slug && commonsSaints.has(slug) ? `/icons/saints/${slug}.webp` : undefined;
}
