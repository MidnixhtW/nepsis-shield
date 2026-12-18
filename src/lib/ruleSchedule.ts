import { useEffect, useState } from "react";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import type { PrayerTime } from "@/content/dailyPrayerSteps";

// When the person means to pray each hour of their rule, whether the rule was set with their priest, and whether the
// note about a long rule was already shown. Kept on this device only, and carried in the backup with the rest.
export const RULE_SCHEDULE_KEY = "prayer_rule:schedule:v1";
const CHANGE_EVENT = "nepsis:rule-schedule-change";

/** Said wherever the rule is set up or shown. */
export const RULE_SETTLES_LINE = "A rule takes about two months to settle, and a missed day changes nothing.";

export type RuleAnchor = "waking" | "before-work" | "lunch" | "after-dinner" | "before-sleep" | "time";

export const RULE_ANCHORS: RuleAnchor[] = ["waking", "before-work", "lunch", "after-dinner", "before-sleep", "time"];

export const ANCHOR_LABELS: Record<RuleAnchor, string> = {
  waking: "On waking",
  "before-work": "Before work or a shift",
  lunch: "At lunch",
  "after-dinner": "After dinner",
  "before-sleep": "Before sleep",
  time: "At a set time",
};

/** The time a reminder at each anchor starts at. The person can change it. */
export const ANCHOR_TIMES: Record<Exclude<RuleAnchor, "time">, string> = {
  waking: "06:30",
  "before-work": "07:30",
  lunch: "12:30",
  "after-dinner": "19:30",
  "before-sleep": "22:00",
};

const DEFAULT_ANCHOR: Record<PrayerTime, Exclude<RuleAnchor, "time">> = {
  morning: "waking",
  evening: "after-dinner",
  night: "before-sleep",
};

export type HourPlan = { anchor: RuleAnchor; time: string };

export type RuleSchedule = {
  hours: Partial<Record<PrayerTime, HourPlan>>;
  /** "Set with my priest", and a short note such as who and when. */
  withPriest?: boolean;
  priestNote?: string;
  /** The note about a long rule is said once. */
  longNoteShown?: boolean;
};

export const PRIEST_NOTE_MAX = 140;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function clean(value: unknown): RuleSchedule {
  if (!value || typeof value !== "object") return { hours: {} };
  const saved = value as Record<string, unknown>;
  const hours: RuleSchedule["hours"] = {};
  const savedHours = (saved.hours && typeof saved.hours === "object" ? saved.hours : {}) as Record<string, unknown>;
  for (const hour of ["morning", "evening", "night"] as PrayerTime[]) {
    const plan = savedHours[hour] as Partial<HourPlan> | undefined;
    if (plan && RULE_ANCHORS.includes(plan.anchor as RuleAnchor) && typeof plan.time === "string" && TIME_PATTERN.test(plan.time)) {
      hours[hour] = { anchor: plan.anchor as RuleAnchor, time: plan.time };
    }
  }
  return {
    hours,
    withPriest: saved.withPriest === true,
    priestNote: typeof saved.priestNote === "string" ? saved.priestNote.slice(0, PRIEST_NOTE_MAX) : "",
    longNoteShown: saved.longNoteShown === true,
  };
}

export function getRuleSchedule(): RuleSchedule {
  return clean(getStoredItem<unknown>(RULE_SCHEDULE_KEY));
}

export function updateRuleSchedule(patch: Partial<RuleSchedule>) {
  setStoredItem(RULE_SCHEDULE_KEY, { ...getRuleSchedule(), ...patch });
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** The plan for one hour, or the anchor it starts with: morning on waking, evening after dinner, night before sleep. */
export function hourPlan(schedule: RuleSchedule, hour: PrayerTime): HourPlan & { chosen: boolean } {
  const saved = schedule.hours[hour];
  if (saved) return { ...saved, chosen: true };
  const anchor = DEFAULT_ANCHOR[hour];
  return { anchor, time: ANCHOR_TIMES[anchor], chosen: false };
}

/** The time a reminder for this hour starts at: the rule's time on Me, so Me, Settings and setup agree. */
export function ruleReminderTime(hour: PrayerTime) {
  return hourPlan(getRuleSchedule(), hour).time;
}

export function setHourPlan(hour: PrayerTime, plan: HourPlan) {
  if (!TIME_PATTERN.test(plan.time)) return;
  const schedule = getRuleSchedule();
  updateRuleSchedule({ hours: { ...schedule.hours, [hour]: plan } });
}

/** A new anchor brings its usual time; "At a set time" keeps the time already there. */
export function planForAnchor(anchor: RuleAnchor, current: string): HourPlan {
  return { anchor, time: anchor === "time" ? current : ANCHOR_TIMES[anchor] };
}

export function useRuleSchedule() {
  const [schedule, setSchedule] = useState<RuleSchedule>(getRuleSchedule);
  useEffect(() => {
    const refresh = () => setSchedule(getRuleSchedule());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return schedule;
}

/** Minutes for a set of prayers read slowly and aloud, about 110 words a minute, as prayerLength.ts counts them. */
export function minutesForSteps(steps: Array<{ body: string[] }>) {
  const words = steps.reduce((sum, step) => sum + step.body.join(" ").split(/\s+/).filter(Boolean).length, 0);
  return Math.max(1, Math.round(words / 110));
}

/** Past about half an hour for one hour of prayer, the rule is long enough to talk over with a priest. */
export const LONG_HOUR_MINUTES = 30;

/** Days since the last day a rule was kept, or null if none was ever kept or today is kept. */
export function daysSinceKept(log: Array<Array<{ key: string; kept: boolean; future: boolean }>>, todayKey: string) {
  const days = log.flat().filter((day) => !day.future && day.key <= todayKey).sort((a, b) => a.key.localeCompare(b.key));
  const today = days.find((day) => day.key === todayKey);
  if (today?.kept) return null;
  const last = [...days].reverse().find((day) => day.kept);
  if (!last) return null;
  const [y1, m1, d1] = last.key.split("-").map(Number);
  const [y2, m2, d2] = todayKey.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}
