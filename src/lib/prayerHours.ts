import { useEffect, useState } from "react";
import { format } from "date-fns";
import type { ResponderMode } from "@/lib/responderMode";

// The Church's daily cycle of services, mapped to the clock hours they traditionally fall near.
// Times vary by parish and monastery; this is a gentle reminder, not a service schedule.
const hours: Array<{ from: number; name: string }> = [
  { from: 0, name: "Midnight Office" },
  { from: 4, name: "Matins" },
  { from: 6, name: "First Hour" },
  { from: 9, name: "Third Hour" },
  { from: 12, name: "Sixth Hour" },
  { from: 15, name: "Ninth Hour" },
  { from: 18, name: "Vespers" },
  { from: 21, name: "Compline" },
];

export function prayerHourName(date: Date) {
  const hour = date.getHours();
  return [...hours].reverse().find((entry) => hour >= entry.from)!.name;
}

/** Roles used to 24-hour time see "06:00" instead of "6:00 AM". */
const TWENTY_FOUR_HOUR_ROLES: ResponderMode[] = ["military", "law", "fire", "ems", "dispatch", "custody"];

export function usesTwentyFourHourTime(role: ResponderMode) {
  return TWENTY_FOUR_HOUR_ROLES.includes(role);
}

/** Current time, refreshed each minute, for clock-based labels. */
/**
 * The date as a line of data: "Sun, Dec 13", and for service roles, who read the clock in 24 hours, the time after
 * it: "Sun, Dec 13, 06:00". `day` is the day being shown; the time comes from `now`.
 */
export function clockDate(now: Date, role: ResponderMode, day: Date = now) {
  const date = format(day, "EEE, MMM d");
  return usesTwentyFourHourTime(role) ? `${date}, ${format(now, "HH:mm")}` : date;
}

/** The time alone, for service roles on a day whose heading is already the date; empty for everyone else. */
export function clockTime(now: Date, role: ResponderMode) {
  return usesTwentyFourHourTime(role) ? format(now, "HH:mm") : "";
}

export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    // On the minute, and again on waking, so "15:30" never lags the phone's own clock.
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = new Date();
      setNow(current);
      clearTimeout(timer);
      timer = setTimeout(tick, 60_000 - (current.getSeconds() * 1000 + current.getMilliseconds()) + 50);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    timer = setTimeout(tick, 60_000 - (new Date().getSeconds() * 1000) + 50);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return now;
}
