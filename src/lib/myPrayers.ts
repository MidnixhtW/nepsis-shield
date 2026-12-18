import { useEffect, useState } from "react";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { loadBookPrayers, prayedLines } from "@/lib/churchBooks";
import type { PrayerStep, PrayerTime } from "@/content/dailyPrayerSteps";
import type { ServiceBlock } from "@/content/services/types";
import {
  BASE_STEP_SLOTS,
  BOOK_FITS,
  FAMILY_FITS,
  GUIDE_FITS,
  ROLE_BRIEF_FIT,
  SAINT_CATEGORY_FITS,
  SAINT_PAGE_FIT,
  SERVICE_FITS,
  SHARED_FITS,
  churchBookFit,
  learnFit,
  placementKey,
  slotRank,
  type AddSlot,
  type Fit,
} from "@/lib/prayerPlacement";

// Prayers the person added to their morning, evening or night prayers from anywhere in the app. Only a reference is
// kept (the prayer's id, the name it was shown with, its hour and slot): the text is read from src/content each time,
// so it is always the app's own text. Kept on this device and carried in the backup on Data and backup.
export const MY_PRAYERS_KEY = "my-prayers:v1";
const CHANGE_EVENT = "nepsis:my-prayers-change";
const MAX_PRAYERS = 40;

export type MyPrayer = { id: string; title: string; hour: PrayerTime; slot: AddSlot; addedAt: number };
/** What a screen passes to "Add to my prayers": the prayer's id, the name to show, and where it goes. */
export type AddablePrayer = { id: string; title: string; fit: Fit };

export const HOURS: PrayerTime[] = ["morning", "evening", "night"];

const ADD_SLOTS = new Set<string>(["opening", "psalms", "troparia", "hour", "theotokos", "saints", "intercessions", "departed", "other"]);

function isMyPrayer(value: unknown): value is MyPrayer {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.hour === "string" &&
    (HOURS as string[]).includes(item.hour) &&
    typeof item.slot === "string" &&
    ADD_SLOTS.has(item.slot) &&
    typeof item.addedAt === "number"
  );
}

export function getMyPrayers(): MyPrayer[] {
  const saved = getStoredItem<unknown>(MY_PRAYERS_KEY);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter(isMyPrayer)
    .filter((item, index, all) => all.findIndex((other) => other.id === item.id) === index)
    .slice(0, MAX_PRAYERS);
}

function save(list: MyPrayer[]) {
  setStoredItem(MY_PRAYERS_KEY, list.slice(0, MAX_PRAYERS));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function addMyPrayer(prayer: AddablePrayer, hour: PrayerTime) {
  const list = getMyPrayers().filter((item) => item.id !== prayer.id);
  save([...list, { id: prayer.id, title: prayer.title, hour, slot: prayer.fit.slot, addedAt: Date.now() }]);
}

/** Takes a prayer out, and says where it was so it can be put back. */
export function removeMyPrayer(id: string): { item: MyPrayer; index: number } | null {
  const list = getMyPrayers();
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) return null;
  save(list.filter((item) => item.id !== id));
  return { item: list[index], index };
}

export function restoreMyPrayer(item: MyPrayer, index: number) {
  const list = getMyPrayers();
  if (list.some((other) => other.id === item.id)) return;
  const next = [...list];
  next.splice(Math.min(index, next.length), 0, item);
  save(next);
}

export function moveMyPrayer(id: string, hour: PrayerTime) {
  save(getMyPrayers().map((item) => (item.id === id ? { ...item, hour } : item)));
}

export function useMyPrayers() {
  const [list, setList] = useState<MyPrayer[]>(getMyPrayers);
  useEffect(() => {
    const refresh = () => setList(getMyPrayers());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}

/** The order they are prayed in: by hour, then by slot, then in the order they were added. */
export function inPrayerOrder(list: MyPrayer[]) {
  return [...list].sort(
    (a, b) => HOURS.indexOf(a.hour) - HOURS.indexOf(b.hour) || slotRank(a.slot) - slotRank(b.slot) || a.addedAt - b.addedAt,
  );
}

// ---- Every prayer that can be added -------------------------------------------------------------------------------

// The names the prayer book's blocks are added under, the same names the prayer search uses.
export const BOOK_TITLES: Record<string, string> = {
  "shared:repentance": "Repentance",
  "shared:grief": "Grief and hope",
  "shared:thanksgiving": "Thanksgiving",
  "shared:mercy": "Mercy today",
  "shared:absent-from-liturgy": "When I cannot be at Liturgy",
  "st-michael:invocation": "St. Michael, invocation",
  "st-michael:before-watch": "St. Michael, before watch or duty",
  "st-michael:protection": "St. Michael, protection without hatred",
  "morning:trinity": "Morning prayers, to the Holy Trinity",
  "morning:father": "Morning prayer to the Father",
  "morning:theotokos": "Morning prayer to the Theotokos",
  "morning:angel": "To the Guardian Angel",
  "morning:patron": "To one's Patron Saint",
  "evening:intro": "Evening prayers",
  "evening:father": "Evening prayer to the Father",
  "evening:christ": "Evening prayer to Jesus Christ",
  "evening:spirit": "Evening prayer to the Holy Spirit",
  "evening:theotokos": "Evening prayer to the Theotokos",
  "night:before-sleep": "Prayer before sleep",
  "saints:theotokos": "Short prayers to the Theotokos",
};

export type CatalogPrayer = AddablePrayer & {
  lines: string[];
  /** The kind of prayer, for the list in Add a prayer. */
  group: string;
  westernOnly?: boolean;
  orthodoxOnly?: boolean;
};

export const CATALOG_GROUPS = [
  "Prayer book",
  "Saints",
  "Services",
  "Learn by heart",
  "Shared by Catholics and Orthodox",
  "Western prayers",
  "Family",
  "Prayers to the saints for a need",
  "Life and service guide",
] as const;

/** The prayed lines of one part of a service: what follows its heading, up to the next heading, without rubrics. */
export function servicePartLines(blocks: ServiceBlock[], key: string): string[] {
  const start = blocks.findIndex((block) => (block.kind === "heading" || block.kind === "subheading") && placementKey(block.text) === key);
  if (start < 0) return [];
  const stopAt = blocks[start].kind === "heading" ? ["heading"] : ["heading", "subheading"];
  const lines: string[] = [];
  for (const block of blocks.slice(start + 1)) {
    if (stopAt.includes(block.kind)) break;
    if (block.kind === "rubric" || block.kind === "subheading") continue;
    if (block.kind === "verse") lines.push(...block.text.split("\n").map((line) => line.trim()).filter(Boolean));
    else lines.push(block.text);
  }
  return lines;
}

async function buildCatalog(): Promise<CatalogPrayer[]> {
  const [texts, shared, { litanyOfHumility }, learn, services, family, { patronNeeds }, { MY_PATRONS }, guide] = await Promise.all([
    import("@/content/prayerBookTexts"),
    import("@/content/sharedPrayers"),
    import("@/content/litanyOfHumility"),
    import("@/content/prayersToLearn"),
    import("@/content/services"),
    import("@/content/familyPrayer"),
    import("@/lib/patronSaints"),
    import("@/content/myPatrons"),
    import("@/content/fieldManual"),
  ]);
  const [churchBookPrayers, bookServices] = await Promise.all([loadBookPrayers(true), services.loadBookServices()]);
  const bookLines: Record<string, string[]> = {
    "shared:repentance": texts.repentancePrayer,
    "shared:grief": texts.griefPrayer,
    "shared:thanksgiving": texts.thanksgivingPrayer,
    "shared:mercy": texts.mercyPrayer,
    "shared:absent-from-liturgy": texts.absentFromLiturgyPrayer,
    "st-michael:invocation": texts.stMichaelInvocation,
    "st-michael:before-watch": texts.stMichaelBeforeWatch,
    "st-michael:protection": texts.stMichaelProtection,
    "morning:trinity": texts.morningTrinity,
    "morning:father": texts.morningFather,
    "morning:theotokos": texts.morningTheotokos,
    "morning:angel": texts.morningAngel,
    "morning:patron": texts.morningPatron,
    "evening:intro": texts.eveningIntro,
    "evening:father": texts.eveningFather,
    "evening:christ": texts.eveningChrist,
    "evening:spirit": texts.eveningSpirit,
    "evening:theotokos": texts.eveningTheotokos,
    "night:before-sleep": texts.nightPrayer,
    "saints:theotokos": texts.theotokosShort,
  };
  const list: CatalogPrayer[] = [];
  for (const [key, fit] of Object.entries(BOOK_FITS)) {
    if (bookLines[key]) list.push({ id: `book:${key}`, title: BOOK_TITLES[key] ?? key, lines: bookLines[key], fit, group: "Prayer book" });
  }
  for (const saint of texts.SAINT_PRAYERS) {
    list.push({
      id: `saint:${saint.id}`,
      title: saint.title,
      lines: saint.lines,
      fit: SAINT_CATEGORY_FITS[saint.category],
      group: "Saints",
      orthodoxOnly: !!saint.churches?.length,
    });
  }
  // The church prayer books: each prayer that has a place in the daily prayers, without its rubrics.
  for (const prayer of churchBookPrayers) {
    const fit = churchBookFit(prayer);
    if (!fit) continue;
    const group = prayer.westernOnly ? "Western prayers" : prayer.saintId || prayer.section === "saints-angels" ? "Saints" : "Prayer book";
    list.push({ id: `churchbook:${prayer.id}`, title: prayer.title, lines: prayedLines(prayer.lines), fit, group, westernOnly: prayer.westernOnly });
  }
  for (const service of [...services.SERVICES, ...bookServices]) {
    const parts = Object.keys(SERVICE_FITS).filter((key) => key.startsWith(`${service.id}:`));
    if (!parts.length) continue;
    const { blocks } = (await service.load()).default;
    for (const block of blocks) {
      if (block.kind !== "heading" && block.kind !== "subheading") continue;
      const key = `${service.id}:${placementKey(block.text)}`;
      const fit = SERVICE_FITS[key];
      if (!fit || list.some((item) => item.id === `service:${key}`)) continue;
      const lines = servicePartLines(blocks, placementKey(block.text));
      if (lines.length) list.push({ id: `service:${key}`, title: serviceTitle(service.title, block.text), lines, fit, group: "Services", westernOnly: service.westernOnly });
    }
  }
  for (const prayer of learn.PRAYERS_TO_LEARN) {
    const fit = learnFit(prayer);
    if (fit) list.push({ id: `learn:${prayer.id}`, title: prayer.title, lines: prayer.sections, fit, group: "Learn by heart" });
  }
  for (const prayer of shared.SHARED_PRAYERS) {
    const fit = SHARED_FITS[prayer.id];
    if (fit) list.push({ id: `shared:${prayer.id}`, title: prayer.title, lines: prayer.lines, fit, group: "Shared by Catholics and Orthodox" });
  }
  list.push({ id: "shared:litany-of-humility", title: "Litany of Humility", lines: litanyOfHumility, fit: SHARED_FITS["litany-of-humility"], group: "Western prayers", westernOnly: true });
  for (const prayer of shared.WESTERN_PRAYERS) {
    const fit = SHARED_FITS[prayer.id];
    if (fit) list.push({ id: `shared:${prayer.id}`, title: prayer.title, lines: prayer.lines, fit, group: "Western prayers", westernOnly: true });
  }
  for (const step of family.EVENING_PRAYER) {
    const key = placementKey(step.title);
    const fit = FAMILY_FITS[key];
    if (fit && step.say) list.push({ id: `family:${key}`, title: familyTitle(step.title), lines: step.say.split(/\n+/).filter(Boolean), fit, group: "Family" });
  }
  for (const need of patronNeeds) {
    list.push({ id: `need:${placementKey(need.need)}`, title: needTitle(need.saints, need.need), lines: [need.prayer], fit: SAINT_PAGE_FIT, group: "Prayers to the saints for a need" });
  }
  for (const patron of MY_PATRONS) {
    list.push({ id: `patron:${patron.id}`, title: patron.name, lines: [patron.prayer], fit: SAINT_PAGE_FIT, group: "Saints" });
  }
  for (const entry of guide.manualEntries) {
    const fit = GUIDE_FITS[entry.id];
    if (fit) list.push({ id: `guide:${entry.id}`, title: entry.title, lines: [entry.prayer], fit, group: "Life and service guide" });
  }
  for (const section of guide.roleSections) {
    list.push({ id: `role:${section.mode}`, title: roleTitle(section.title), lines: [section.prayer], fit: ROLE_BRIEF_FIT, group: "Life and service guide" });
  }
  return list;
}

/** "Panikhida, Kontakion": the service's name with the part. */
export function serviceTitle(service: string, part: string) {
  return `${service}, ${part}`;
}
export function familyTitle(step: string) {
  return `Family prayer, ${step.toLowerCase()}`;
}
export function needTitle(saints: string, need: string) {
  return `${saints}, for ${need.toLowerCase()}`;
}
export function roleTitle(title: string) {
  return `Prayer for ${title.toLowerCase()}`;
}

let catalog: Promise<CatalogPrayer[]> | null = null;

/** Every prayer that can be added, loaded once. All are bundled, so this works offline. */
export function loadPrayerCatalog() {
  catalog ??= buildCatalog().catch((error) => {
    catalog = null;
    throw error;
  });
  return catalog;
}

export function usePrayerCatalog(enabled = true) {
  const [list, setList] = useState<CatalogPrayer[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    loadPrayerCatalog().then(
      (loaded) => current && setList(loaded),
      () => current && setList([]),
    );
    return () => {
      current = false;
    };
  }, [enabled]);
  return list;
}

// ---- Placing them in the daily prayers ----------------------------------------------------------------------------

export type FlowStep = PrayerStep & { added?: boolean };

function rankOf(step: FlowStep & { slot?: AddSlot }) {
  return slotRank(step.slot ?? BASE_STEP_SLOTS[step.title] ?? "hour");
}

/** The first words of the first line that is prayed, skipping a label line such as "TO THE FATHER:". */
function openingWords(lines: string[]) {
  const first = lines.find((line) => !/^[^a-z]*:$/.test(line.trim())) ?? "";
  return first.trim().slice(0, 60);
}

/**
 * The flow with the added prayers in their slots: each goes after the last step of its own slot or an earlier one,
 * and after any prayer added there before it. The base order is not strictly by slot (the morning has the guardian
 * angel before Psalm 50), so placing after the last earlier step keeps an added psalm after Psalm 50 and an added
 * prayer of the hour after the morning prayer. The last step (the dismissal) stays last.
 * A prayer the flow already says is not said twice.
 */
export function withAddedPrayers(flow: PrayerStep[], list: MyPrayer[], texts: CatalogPrayer[] | null, time: PrayerTime): FlowStep[] {
  if (!texts || !flow.length) return flow;
  const said = flow.map((step) => step.body.join(" "));
  const added = inPrayerOrder(list.filter((item) => item.hour === time))
    .map((item) => ({ item, text: texts.find((prayer) => prayer.id === item.id) }))
    .filter((entry): entry is { item: MyPrayer; text: CatalogPrayer } => {
      if (!entry.text) return false;
      const words = openingWords(entry.text.lines);
      return !!words && !said.some((body) => body.includes(words));
    });
  if (!added.length) return flow;
  const steps: Array<FlowStep & { slot?: AddSlot }> = [...flow];
  for (const { item, text } of added) {
    const rank = slotRank(text.fit.slot);
    const dismissal = slotRank("dismissal");
    let last = 0;
    steps.forEach((step, index) => {
      const stepRank = rankOf(step);
      if (stepRank <= rank && stepRank < dismissal) last = index;
    });
    // Never after the dismissal: a flow that ends with "Close" keeps it last.
    const at = Math.min(last + 1, rankOf(steps[steps.length - 1]) === dismissal ? steps.length - 1 : steps.length);
    steps.splice(at, 0, { title: item.title, body: text.lines, added: true, slot: text.fit.slot });
  }
  return steps.map(({ title, body, added: mine }) => (mine ? { title, body, added: true } : { title, body }));
}
