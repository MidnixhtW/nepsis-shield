import { useEffect, useMemo, useState } from "react";
import { useCurrentDay } from "@/hooks/useCurrentDay";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";

export type DailyHabitKey = "prayer" | "reading" | "reflection" | "mercy";
export type PrayerTimeKey = "morning" | "evening" | "night" | "personal";
export type PrayerModeKey = "short" | "standard" | "long" | "seraphim" | "watch" | "personal";
export type QuickStateKey = "anxious" | "tired" | "tempted" | "grateful" | "angry" | "dry" | "lonely" | "sleepless" | "scrolling" | "proud" | "away";

export type ResumeTarget = {
  section?: "today" | "pray" | "read" | "learn" | "me";
  tab?: string;
  read?: string;
  path?: string;
};

export type GlobalResume = {
  label: string;
  helper: string;
  target: ResumeTarget;
  updatedAt: number;
};

export type PrayerResume = {
  date: string;
  time: Exclude<PrayerTimeKey, "personal">;
  mode: PrayerModeKey;
  stepIndex: number;
  totalSteps: number;
  title: string;
  updatedAt: number;
};

export type Intention = {
  id: string;
  text: string;
  createdAt: number;
  answered: boolean;
};

export type CustomRuleStep = {
  id: string;
  label: string;
  createdAt: number;
};

export type DailyRecord = {
  date: string;
  habits: Record<DailyHabitKey, boolean>;
  prayers: Partial<Record<PrayerTimeKey, boolean>>;
  quickState?: QuickStateKey;
  updatedAt: number;
};

export type HabitStore = {
  records: Record<string, DailyRecord>;
  intentions: Intention[];
  prayerResume?: PrayerResume;
  globalResume?: GlobalResume;
  customRuleSteps: CustomRuleStep[];
};

export type DailyRhythm = {
  todayKey: string;
  today: DailyRecord;
  /** Before four in the morning, last night's record, so night prayers said before midnight still count. */
  lastNight?: DailyRecord;
  intentions: Intention[];
  prayerResume?: PrayerResume;
  globalResume?: GlobalResume;
  customRuleSteps: CustomRuleStep[];
  /** The Watchfulness Log: the last twelve weeks, Monday-first columns, true where a prayer rule was kept. */
  log: Array<Array<{ key: string; kept: boolean; future: boolean }>>;
};

const STORE_KEY = "daily_rhythm:v1";
const CHANGE_EVENT = "daily-rhythm:change";

const EMPTY_HABITS: Record<DailyHabitKey, boolean> = {
  prayer: false,
  reading: false,
  reflection: false,
  mercy: false,
};

function canUseBrowserStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function dayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Before four in the morning, night prayers still belong to the night before. */
function prayerDayKey(time: string, date = new Date()) {
  if (time !== "night" || date.getHours() >= 4) return dayKey(date);
  return dayKey(addDays(date, -1));
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function emptyRecord(date = dayKey()): DailyRecord {
  return {
    date,
    habits: { ...EMPTY_HABITS },
    prayers: {},
    updatedAt: Date.now(),
  };
}

function getStore(): HabitStore {
  if (!canUseBrowserStorage()) {
    return { records: {}, intentions: [], customRuleSteps: [] };
  }

  const saved = getStoredItem<Partial<HabitStore>>(STORE_KEY);
  return {
    records: saved?.records ?? {},
    intentions: saved?.intentions ?? [],
    prayerResume: saved?.prayerResume,
    globalResume: saved?.globalResume,
    customRuleSteps: saved?.customRuleSteps ?? [],
  };
}

// Prayers pinned before pins became Favorites, kept as `favoritePrayerIds` in this store until
// takeLegacyPinnedPrayerIds hands them over. Saves keep them so no pin is lost before that.
function legacyPinnedPrayerIds(): string[] | null {
  const saved = getStoredItem<Record<string, unknown>>(STORE_KEY);
  if (!saved || typeof saved !== "object" || !("favoritePrayerIds" in saved)) return null;
  return Array.isArray(saved.favoritePrayerIds)
    ? saved.favoritePrayerIds.filter((id): id is string => typeof id === "string")
    : [];
}

function saveStore(store: HabitStore) {
  if (!canUseBrowserStorage()) return;

  const pins = legacyPinnedPrayerIds();
  setStoredItem(STORE_KEY, pins ? { ...store, favoritePrayerIds: pins } : store);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function mutateStore(mutator: (store: HabitStore) => void) {
  const store = getStore();
  mutator(store);
  saveStore(store);
}

function keptRule(record: DailyRecord | undefined) {
  return !!record && Object.values(record.prayers).some(Boolean);
}

const LOG_WEEKS = 12;

function buildLog(store: HabitStore) {
  const now = new Date();
  const mondayOffset = (now.getDay() + 6) % 7;
  const start = addDays(now, -mondayOffset - (LOG_WEEKS - 1) * 7);
  return Array.from({ length: LOG_WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = addDays(start, week * 7 + day);
      const key = dayKey(date);
      return { key, kept: keptRule(store.records[key]), future: date > now && key !== dayKey(now) };
    }),
  );
}

function getTodayRecord(store: HabitStore) {
  const today = dayKey();
  return store.records[today] ?? emptyRecord(today);
}

function buildRhythm(): DailyRhythm {
  const store = getStore();
  const today = dayKey();
  const todayRecord = getTodayRecord(store);

  return {
    todayKey: today,
    today: todayRecord,
    lastNight: new Date().getHours() < 4 ? store.records[prayerDayKey("night")] : undefined,
    intentions: store.intentions,
    prayerResume: store.prayerResume?.date === today ? store.prayerResume : undefined,
    globalResume: store.globalResume,
    customRuleSteps: store.customRuleSteps,
    log: buildLog(store),
  };
}

export function useDailyRhythm() {
  const [version, setVersion] = useState(0);
  const today = useCurrentDay();

  useEffect(() => {
    if (!canUseBrowserStorage()) return;

    const update = () => setVersion((v) => v + 1);
    window.addEventListener(CHANGE_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CHANGE_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return useMemo(() => buildRhythm(), [version, today]);
}

export function markHabitComplete(habit: DailyHabitKey, completed = true) {
  mutateStore((store) => {
    const today = dayKey();
    const record = store.records[today] ?? emptyRecord(today);
    record.habits = { ...EMPTY_HABITS, ...record.habits, [habit]: completed };
    record.updatedAt = Date.now();
    store.records[today] = record;
  });
}

// The rule of prayer checklist (PrayerRule) keeps its ticks under these keys; finishing morning or evening prayers
// ticks its "morning" or "evening" item for today, unless saving the rule is turned off.
const RULE_PROGRESS_PREFIX = "prayer_rule:progress:";
const RULE_SAVE_KEY = "privacy:prayer_rule_save";
const RULE_PROGRESS_TTL_MS = 1000 * 60 * 60 * 24 * 14;

function tickRuleItem(item: "morning" | "evening") {
  if (!canUseBrowserStorage() || getStoredItem<boolean>(RULE_SAVE_KEY) === false) return;
  const key = `${RULE_PROGRESS_PREFIX}${dayKey()}`;
  const progress = getStoredItem<Record<string, boolean>>(key) ?? {};
  if (progress[item]) return;
  setStoredItem(key, { ...progress, [item]: true }, { ttlMs: RULE_PROGRESS_TTL_MS });
}

export function markPrayerComplete(time: PrayerTimeKey, mode: PrayerModeKey) {
  const fullPrayers = mode === "short" || mode === "standard" || mode === "long";
  if (fullPrayers && (time === "morning" || time === "evening")) tickRuleItem(time);
  mutateStore((store) => {
    const today = prayerDayKey(mode === "personal" ? "personal" : time);
    const record = store.records[today] ?? emptyRecord(today);
    record.habits = { ...EMPTY_HABITS, ...record.habits, prayer: true };
    record.prayers = { ...record.prayers, [mode === "personal" ? "personal" : time]: true };
    record.updatedAt = Date.now();
    store.records[today] = record;
    if (store.prayerResume?.date === today) store.prayerResume = undefined;
  });
}

export function savePrayerResume(resume: Omit<PrayerResume, "date" | "updatedAt">) {
  mutateStore((store) => {
    store.prayerResume = {
      ...resume,
      date: dayKey(),
      updatedAt: Date.now(),
    };
    store.globalResume = {
      label: "Continue prayer",
      helper: `${resume.title}, step ${resume.stepIndex + 1} of ${resume.totalSteps}`,
      target: { section: "pray", tab: "daily" },
      updatedAt: Date.now(),
    };
  });
}

export function clearPrayerResume() {
  mutateStore((store) => {
    store.prayerResume = undefined;
  });
}

export function getPrayerResume() {
  const resume = getStore().prayerResume;
  return resume?.date === dayKey() ? resume : undefined;
}

export function saveGlobalResume(resume: Omit<GlobalResume, "updatedAt">) {
  mutateStore((store) => {
    store.globalResume = { ...resume, updatedAt: Date.now() };
  });
}

export function setQuickState(state: QuickStateKey) {
  mutateStore((store) => {
    const today = dayKey();
    const record = store.records[today] ?? emptyRecord(today);
    record.quickState = state;
    record.updatedAt = Date.now();
    store.records[today] = record;
  });
}

export function addIntention(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return false;

  mutateStore((store) => {
    store.intentions = [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        text: trimmed,
        createdAt: Date.now(),
        answered: false,
      },
      ...store.intentions,
    ].slice(0, 12);
  });

  return true;
}

export function removeIntention(id: string) {
  mutateStore((store) => {
    store.intentions = store.intentions.filter((item) => item.id !== id);
  });
}

/**
 * Returns the prayers pinned in the old prayer book once, then rewrites the store without the
 * `favoritePrayerIds` field. No change event: nothing on screen reads that field, and this can
 * run while a component renders.
 */
export function takeLegacyPinnedPrayerIds(): string[] {
  if (!canUseBrowserStorage()) return [];
  const pins = legacyPinnedPrayerIds();
  if (!pins) return [];
  setStoredItem(STORE_KEY, getStore());
  return pins;
}

export function addCustomRuleStep(label: string) {
  const trimmed = label.trim();
  if (!trimmed) return false;

  mutateStore((store) => {
    store.customRuleSteps = [
      ...store.customRuleSteps,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        label: trimmed,
        createdAt: Date.now(),
      },
    ].slice(-12);
  });

  return true;
}

/** Removes the step and returns it with its place, so it can be put back with restoreCustomRuleStep. */
export function removeCustomRuleStep(id: string) {
  const index = getStore().customRuleSteps.findIndex((item) => item.id === id);
  const removed = index >= 0 ? getStore().customRuleSteps[index] : null;
  mutateStore((store) => {
    store.customRuleSteps = store.customRuleSteps.filter((item) => item.id !== id);
  });
  return removed ? { step: removed, index } : null;
}

export function restoreCustomRuleStep(step: CustomRuleStep, index: number) {
  mutateStore((store) => {
    if (store.customRuleSteps.some((item) => item.id === step.id)) return;
    const next = [...store.customRuleSteps];
    next.splice(Math.min(index, next.length), 0, step);
    store.customRuleSteps = next.slice(-12);
  });
}
