// Where an added prayer goes in the daily prayers. One plain table, so a priest's correction is one line here.
//
// Each prayer that can be added has a fit: the slot it joins in the order of the prayer rule, and the hour it
// belongs to ("any" means the hour that comes next when it is added). The person can move it to another hour later.
// The texts themselves live in src/content and are never copied here; this file only says where each one goes.
import type { PrayerTime } from "@/content/dailyPrayerSteps";
import type { SaintPrayer } from "@/content/prayerBookTexts";
import type { PrayerToLearn } from "@/content/prayersToLearn";
import type { BookPrayer, BookSection } from "@/content/churchBooks/types";

// The order of the Byzantine prayer rule, first to last. An added prayer goes after everything in its own slot
// and before the first step of a later slot.
export const SLOT_ORDER = [
  // "In the name of the Father", O Heavenly King, the Trisagion to the Lord's Prayer. Always first.
  "opening",
  // The troparia of the hour: "Having arisen from sleep" in the morning, "Have mercy on us" in the evening.
  "troparia",
  // Psalms, and the Creed: in the morning prayers Psalm 50 and the Creed follow the troparia.
  "psalms",
  // The prayers proper to the hour: morning prayers, evening prayers, prayers before sleep.
  "hour",
  // Prayers to the Theotokos, after the prayers of the hour.
  "theotokos",
  // The guardian angel, one's patron and the saints: in the prayer books these follow the Theotokos.
  // A saint's troparion, kontakion or short prayer goes here.
  "saints",
  // Intercessions for others: the living, the sick, those in need, those who serve, enemies.
  "intercessions",
  // The departed, after the living.
  "departed",
  // A prayer that fits no slot above: just before the dismissal.
  "other",
  // "It is truly meet" and the dismissal. Always last; nothing is added after it.
  "dismissal",
] as const;

export type Slot = (typeof SLOT_ORDER)[number];
/** The slots an added prayer can join. */
export type AddSlot = Exclude<Slot, "dismissal">;
export type Fit = { slot: AddSlot; hour: PrayerTime | "any" };

export function slotRank(slot: Slot) {
  return SLOT_ORDER.indexOf(slot);
}

// The steps the daily prayers already have, by title, so an added prayer knows what it comes after.
// A step not listed here counts as a prayer of the hour.
export const BASE_STEP_SLOTS: Record<string, Slot> = {
  Begin: "opening",
  "O Heavenly King": "opening",
  "Christ is risen": "opening",
  "Trisagion prayers": "opening",
  Trisagion: "opening",
  "Psalm 50 (51) excerpts": "psalms",
  "The Creed": "psalms",
  "Prayer to the Holy Trinity": "troparia",
  "Have mercy on us": "troparia",
  "Guardian angel": "saints",
  "Holy Archangel Michael": "saints",
  "For peace": "intercessions",
  Intercessions: "intercessions",
  "Remember, O Lord": "intercessions",
  Theotokos: "theotokos",
  "Prayer to the Theotokos": "theotokos",
  Close: "dismissal",
};

const fit = (slot: AddSlot, hour: Fit["hour"] = "any"): Fit => ({ slot, hour });

// The prayer book (Pray, Prayer texts), by the id each block is shown with. Meals are left out: they belong at table.
export const BOOK_FITS: Record<string, Fit> = {
  "shared:repentance": fit("hour", "evening"),
  "shared:grief": fit("departed"),
  "shared:thanksgiving": fit("hour"),
  "shared:mercy": fit("hour", "morning"),
  "shared:absent-from-liturgy": fit("hour"),
  "st-michael:invocation": fit("saints"),
  "st-michael:before-watch": fit("intercessions"),
  "st-michael:protection": fit("intercessions"),
  "morning:trinity": fit("troparia", "morning"),
  "morning:father": fit("hour", "morning"),
  "morning:theotokos": fit("theotokos", "morning"),
  "morning:angel": fit("saints", "morning"),
  "morning:patron": fit("saints", "morning"),
  "evening:intro": fit("troparia", "evening"),
  "evening:father": fit("hour", "evening"),
  "evening:christ": fit("hour", "evening"),
  "evening:spirit": fit("hour", "evening"),
  "evening:theotokos": fit("theotokos", "evening"),
  "night:before-sleep": fit("hour", "night"),
  "saints:theotokos": fit("theotokos"),
};

// Prayers shared by Catholics and Orthodox, and the Western prayers, by their id in sharedPrayers.ts.
export const SHARED_FITS: Record<string, Fit> = {
  "sub-tuum": fit("theotokos"),
  "st-ephrem": fit("hour"),
  "gladsome-light": fit("hour", "evening"),
  "te-deum": fit("hour", "morning"),
  gloria: fit("hour", "morning"),
  magnificat: fit("theotokos"),
  "nunc-dimittis": fit("hour", "evening"),
  memorare: fit("theotokos"),
  "anima-christi": fit("other"),
  // A prayer to the guardian angel goes with the angel and the saints, as the guardian angel prayer does.
  "angel-of-god": fit("saints", "night"),
  "collect-for-purity": fit("hour", "morning"),
  "christ-with-me": fit("hour", "morning"),
  "litany-of-humility": fit("other"),
};

// A prayer to a saint, by its category in prayerBookTexts.ts: every saint's prayer goes with the saints, after the Theotokos.
export const SAINT_CATEGORY_FITS: Record<SaintPrayer["category"], Fit> = {
  north_america: fit("saints"),
  teachers: fit("saints"),
  modern: fit("saints"),
  martyrs: fit("saints"),
  monastics: fit("saints"),
  women: fit("saints"),
  angels: fit("saints"),
  other: fit("saints"),
};

// Learn by heart, by group, with the prayers that are an exception. null: not offered, because the daily prayers
// already say it at every length (the Jesus Prayer, "It is truly meet") or it belongs at table.
export const LEARN_GROUP_FITS: Record<PrayerToLearn["group"], Fit> = {
  core: fit("opening"),
  psalms: fit("psalms"),
  children: fit("hour", "night"),
};
export const LEARN_FITS: Record<string, Fit | null> = {
  "jesus-prayer": null,
  "truly-meet": null,
  "meal-blessing": null,
  creed: fit("psalms"),
  "beneath-compassion": fit("theotokos"),
};

// Parts of the services that can be added, by service and the heading they are under, with the service's own hour.
export const SERVICE_FITS: Record<string, Fit> = {
  "compline:psalm-50-51": fit("psalms", "night"),
  "compline:a-prayer-of-st-basil-the-great": fit("hour", "night"),
  "compline:prayer-to-the-most-holy-theotokos-by-the-monk-paul": fit("theotokos", "night"),
  "compline:a-prayer-to-our-lord-jesus-christ-by-the-monk-antiochus": fit("hour", "night"),
  "hours:psalm-90-91": fit("psalms"),
  "akathist:kontakion": fit("theotokos"),
  "panikhida:kontakion": fit("departed"),
  "fallen-warriors:kontakion-tone-viii": fit("departed"),
  "standrew-litany:the-litany": fit("intercessions"),
  "ritual-litany-of-the-saints:psalm-70-deus-in-adjutorium": fit("psalms"),
  "ritual-commendation-of-a-soul:a-pleading-of-the-passion-in-the-name-of-the-sick-person": fit("intercessions"),
  "ritual-vespers-of-the-departed:psalm-130-de-profundis": fit("departed", "evening"),
  "ritual-lauds-of-the-departed:psalm-51-miserere-mei-deus": fit("departed", "morning"),
  "ritual-prayers-for-the-departed:psalm-130-de-profundis": fit("departed"),
};

// The church prayer books (src/content/churchBooks), by the section each prayer is printed in. Meals are left out:
// they belong at table. CHURCH_BOOK_FITS below holds the prayers that go elsewhere than their section.
export const CHURCH_BOOK_SECTION_FITS: Record<BookSection, Fit | null> = {
  morning: fit("hour", "morning"),
  "hours-of-day": fit("hour"),
  table: null,
  "before-sleep": fit("hour", "night"),
  occasions: fit("hour"),
  "saints-angels": fit("saints"),
  theotokos: fit("theotokos"),
  seasons: fit("hour"),
  "communion-before": fit("hour"),
  "communion-after": fit("hour"),
  departed: fit("departed"),
  "western-occasions": fit("hour"),
  "western-communion": fit("other"),
  litany: fit("other"),
};

export const CHURCH_BOOK_FITS: Record<string, Fit> = {
  "stm-hours-first-hour-basil": fit("hour", "morning"),
  "stm-hours-third-hour-basil": fit("hour", "morning"),
  "stm-hours-early-evening-basil": fit("hour", "evening"),
  "stm-hours-night-seasons-basil": fit("hour", "night"),
  "stm-hours-two-songs-midnight": fit("hour", "night"),
  "terryville-brief-intercession": fit("intercessions"),
  "terryville-longer-intercession": fit("intercessions"),
  "terryville-for-the-sick": fit("intercessions"),
  "terryville-for-the-sick-2": fit("intercessions"),
  "terryville-terminally-ill": fit("intercessions"),
  "terryville-parents-for-children": fit("intercessions"),
  "terryville-children-for-parents": fit("intercessions"),
  "terryville-for-enemies": fit("intercessions"),
  "terryville-before-work": fit("hour", "morning"),
  "terryville-after-work": fit("hour", "evening"),
  "standrew-st-michael": fit("saints"),
  "standrew-guardian-angel": fit("saints"),
  "standrew-sick-person": fit("intercessions"),
  "standrew-sick-child": fit("intercessions"),
  "standrew-before-operation": fit("intercessions"),
  "standrew-mental-darkness": fit("intercessions"),
  "standrew-arising-holy-trinity": fit("hour", "morning"),
  "standrew-evening-troparia-thanksgiving": fit("hour", "evening"),
  "ritual-for-the-sick": fit("intercessions"),
  "ritual-prayer-for-peace": fit("intercessions"),
  "ritual-armed-forces": fit("intercessions"),
};

export function churchBookFit(prayer: Pick<BookPrayer, "id" | "section">): Fit | null {
  return CHURCH_BOOK_FITS[prayer.id] ?? CHURCH_BOOK_SECTION_FITS[prayer.section];
}

// Family prayer (Pray, Family), by step title: the family's evening prayer, so it joins the evening.
export const FAMILY_FITS: Record<string, Fit> = {
  "pray-for-each-other": fit("intercessions", "evening"),
};

// The Life and service guide, by situation id, and the role briefs, all of which are prayers for the day's work.
export const GUIDE_FITS: Record<string, Fit> = {
  "morning-watch": fit("hour", "morning"),
  "under-stress": fit("hour"),
  "for-courage": fit("hour"),
  "wounded-sick": fit("intercessions"),
  departed: fit("departed"),
  "after-danger": fit("hour", "evening"),
};
export const ROLE_BRIEF_FIT: Fit = fit("hour", "morning");

// Prayers to the saints for a need (Lives and name days, and each saint's page), and the patrons on the
// Philokalia guide's shelf: prayers to a saint, so they go with the saints.
export const SAINT_PAGE_FIT: Fit = fit("saints");

/** A plain id from a heading: "Psalm 50 (51)" becomes "psalm-50-51". */
export function placementKey(text: string) {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function learnFit(prayer: Pick<PrayerToLearn, "id" | "group">): Fit | null {
  return prayer.id in LEARN_FITS ? LEARN_FITS[prayer.id] : LEARN_GROUP_FITS[prayer.group];
}

export function serviceFit(serviceId: string, heading: string): Fit | null {
  return SERVICE_FITS[`${serviceId}:${placementKey(heading)}`] ?? null;
}

/** The hour an "any" prayer joins when it is added: the next prayers not yet said today. */
export function nextHour(current: PrayerTime, prayedToday: Partial<Record<PrayerTime, boolean>>): PrayerTime {
  const order: PrayerTime[] = ["morning", "evening", "night"];
  const start = order.indexOf(current);
  for (let step = 0; step < order.length; step++) {
    const hour = order[(start + step) % order.length];
    // Once tonight's prayers are said, the next prayers are tomorrow's morning prayers.
    if (step > 0 && hour === "morning") return hour;
    if (!prayedToday[hour]) return hour;
  }
  return current;
}
