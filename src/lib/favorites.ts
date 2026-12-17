import { useEffect, useState } from "react";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { DESTINATIONS, type Destination } from "@/lib/destinations";
import { takeLegacyPinnedPrayerIds } from "@/lib/dailyHabits";
import { currentAddress } from "@/lib/personalTabs";

// Places in the app the person starred, kept on this device. Each favorite is a link inside the app.
export const FAVORITES_KEY = "favorites:v1";
const CHANGE_EVENT = "nepsis:favorites-change";
const MAX_FAVORITES = 16;

export type Favorite = { to: string; label: string; area: string };

function isFavorite(value: unknown): value is Favorite {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.to === "string" && item.to.startsWith("/") && typeof item.label === "string" && typeof item.area === "string";
}

// Favorites saved before rule, names, journal and groups moved to Me keep working under their new address.
function readFavorites(): Favorite[] {
  const saved = getStoredItem<unknown>(FAVORITES_KEY);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter(isFavorite)
    .map((item) => ({ ...item, to: currentAddress(item.to) }))
    .filter((item, index, all) => all.findIndex((other) => other.to === item.to) === index)
    .slice(0, MAX_FAVORITES);
}

// A prayer from the prayer book's list, as a link that opens the prayer book with that prayer shown first.
export const PRAYER_FAVORITE_AREA = "Prayer texts";

export function prayerFavoriteLink(id: string) {
  return `/pray?tab=prayers&prayer=${encodeURIComponent(id)}`;
}

// Titles of the prayers that could be pinned in the prayer book, so old pins get their names
// without loading the prayer texts here. They match favoritePrayerOptions in prayerBookTexts.
const PINNABLE_PRAYER_TITLES: Record<string, string> = {
  basics: "Common starting prayers",
  jesus: "Jesus Prayer",
  repentance: "Repentance",
  thanksgiving: "Thanksgiving",
  mercy: "Mercy today",
  "st-michael": "St. Michael",
  "before-sleep": "Before sleep",
  theotokos: "Theotokos",
  "litany-of-humility": "Litany of Humility",
  "absent-from-liturgy": "When I cannot be at Liturgy",
  "st-ephrem": "Prayer of St. Ephrem",
};

// Pinned prayers became Favorites. The first time favorites are read, the old pins are added
// (skipping any already there) and removed from where they were kept. Written without a change
// event because this runs while a component renders.
let pinsMigrated = false;
function migratePinnedPrayers() {
  if (pinsMigrated) return;
  pinsMigrated = true;
  const pinned = takeLegacyPinnedPrayerIds().filter((id) => id in PINNABLE_PRAYER_TITLES);
  if (!pinned.length) return;
  const list = readFavorites();
  const added = pinned
    .map((id) => ({ to: prayerFavoriteLink(id), label: PINNABLE_PRAYER_TITLES[id], area: PRAYER_FAVORITE_AREA }))
    .filter((item, index, all) => !list.some((favorite) => favorite.to === item.to) && all.findIndex((other) => other.to === item.to) === index);
  if (added.length) setStoredItem(FAVORITES_KEY, [...list, ...added].slice(0, MAX_FAVORITES));
}

export function getFavorites(): Favorite[] {
  migratePinnedPrayers();
  return readFavorites();
}

function save(list: Favorite[]) {
  setStoredItem(FAVORITES_KEY, list.slice(0, MAX_FAVORITES));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function toggleFavorite(item: Favorite) {
  const list = getFavorites();
  save(list.some((favorite) => favorite.to === item.to) ? list.filter((favorite) => favorite.to !== item.to) : [item, ...list]);
}

/** Puts a removed favorite back at its old place. */
export function restoreFavorite(item: Favorite, index: number) {
  const list = getFavorites();
  if (list.some((favorite) => favorite.to === item.to)) return;
  const next = [...list];
  next.splice(Math.min(index, next.length), 0, item);
  save(next);
}

export function favoriteFor(to: string): Favorite {
  const known: Destination | undefined = DESTINATIONS.find((destination) => destination.to === to);
  return known ? { to, label: known.label, area: known.area } : { to, label: to, area: "App" };
}

export function useFavorites() {
  const [list, setList] = useState<Favorite[]>(getFavorites);
  useEffect(() => {
    const refresh = () => setList(getFavorites());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}
