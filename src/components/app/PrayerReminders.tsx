import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { usePrayerReminderStatus } from "@/hooks/usePrayerReminderStatus";
import { createSimpleIcs, downloadTextFile } from "@/lib/ics";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import {
  cancelSystemPrayerReminder,
  nativeRemindersAvailable,
  scheduleSystemPrayerReminder,
} from "@/lib/systemPrayerReminders";
import { toast } from "sonner";
import { REMINDER_PREFS_KEY } from "@/lib/prayerReminderPrefs";
import { ruleReminderTime } from "@/lib/ruleSchedule";
import { useSettings } from "@/hooks/useSettings";
import { syncWebPush, webPushActive, webPushSupported, type PushReminders, type PushResult } from "@/lib/webPush";
import css from "./PrayerReminders.module.css";

type PrayerTime = "morning" | "evening" | "night" | "scroll" | "angelus";
type ReminderPrefs = Record<PrayerTime, { enabled: boolean; time: string }>;


// Off until the person turns one on, so a switch that looks on always means a reminder is set. The three hours of
// prayer start at the rule's times (ruleSchedule.ts), the same ones Me shows.
function defaultReminders(): ReminderPrefs {
  return {
    morning: { enabled: false, time: ruleReminderTime("morning") },
    evening: { enabled: false, time: ruleReminderTime("evening") },
    night: { enabled: false, time: ruleReminderTime("night") },
    scroll: { enabled: false, time: "22:30" },
    angelus: { enabled: false, time: "12:00" },
  };
}

// Times this page used to start at before it followed the rule. A reminder still off at one of these was never set,
// so it moves to the rule's time.
const OLD_DEFAULTS: Partial<Record<PrayerTime, string>> = { morning: "07:00", evening: "18:00", night: "21:30" };

function withDefault(key: PrayerTime, fallback: ReminderPrefs[PrayerTime], saved?: Partial<ReminderPrefs[PrayerTime]>) {
  const merged = { ...fallback, ...saved };
  return !merged.enabled && OLD_DEFAULTS[key] === merged.time ? { ...merged, time: fallback.time } : merged;
}

const prayerLabels: Record<PrayerTime, string> = {
  morning: "Morning prayer",
  evening: "Evening prayer",
  night: "Night prayer",
  scroll: "Before you scroll",
  angelus: "The Angelus",
};

const prayerHints: Partial<Record<PrayerTime, string>> = {
  scroll: "One minute of prayer at the time you usually pick up your phone at night.",
  angelus: "Traditionally at noon (also 6am and 6pm): The Angel of the Lord declared unto Mary.",
};

function enabledTimes(prefs: ReminderPrefs): PushReminders {
  const out: PushReminders = {};
  for (const key of Object.keys(prefs) as PrayerTime[]) if (prefs[key].enabled) out[key] = prefs[key].time;
  return out;
}

const PUSH_PROBLEM: Record<Exclude<PushResult, { ok: true }>["reason"], string> = {
  unsupported: "This browser can't show notifications. Use Add to calendar instead.",
  "install-first": "On iPhone, add Nepsis Shield to your Home Screen first (Share, then Add to Home Screen), open it from there, and turn this on again.",
  denied: "Notifications are blocked for Nepsis Shield. Allow them in your browser's site settings, or use Add to calendar.",
  unavailable: "Notifications aren't switched on for the app yet. Use Add to calendar for now.",
  failed: "Couldn't turn on reminders. Setting them up needs a signal.",
};

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function makeReminderDate(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const start = new Date();
  start.setHours(hours || 0, minutes || 0, 0, 0);
  if (start.getTime() < Date.now()) start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setMinutes(end.getMinutes() + 15);
  return { start, end };
}

function displayTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const at = new Date();
  at.setHours(hours || 0, minutes || 0, 0, 0);
  return at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function PrayerReminders() {
  const native = nativeRemindersAvailable();
  const [reminders, setReminders] = useState<ReminderPrefs>(defaultReminders);
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState<PrayerTime | null>(null);
  const [downloaded, setDownloaded] = useState<Partial<Record<PrayerTime, string>>>({});
  const reminderStatus = usePrayerReminderStatus();
  const { settings } = useSettings();
  const push = !native && webPushSupported();
  const [pushOn, setPushOn] = useState(false);

  useEffect(() => {
    if (push) void webPushActive().then(setPushOn);
  }, [push]);

  useEffect(() => {
    const savedReminders = getStoredItem<Partial<ReminderPrefs>>(REMINDER_PREFS_KEY);
    if (savedReminders) {
      const fallback = defaultReminders();
      setReminders({
        morning: withDefault("morning", fallback.morning, savedReminders.morning),
        evening: withDefault("evening", fallback.evening, savedReminders.evening),
        night: withDefault("night", fallback.night, savedReminders.night),
        scroll: withDefault("scroll", fallback.scroll, savedReminders.scroll),
        angelus: withDefault("angelus", fallback.angelus, savedReminders.angelus),
      });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setStoredItem(REMINDER_PREFS_KEY, reminders);
  }, [hydrated, reminders]);

  function savePref(key: PrayerTime, patch: Partial<ReminderPrefs[PrayerTime]>) {
    setReminders((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }

  // In the app the switch shows what is really scheduled; in a browser it shows the saved choice.
  function isOn(key: PrayerTime) {
    return native ? Boolean(reminderStatus.scheduled[key]) : reminders[key].enabled;
  }

  async function schedule(key: PrayerTime, time: string) {
    const label = prayerLabels[key];
    const result = await scheduleSystemPrayerReminder({ key, label, time });
    if (result.ok) {
      savePref(key, { enabled: true, time });
      await reminderStatus.refresh();
      return;
    }
    if ("reason" in result && result.reason === "permission-denied") {
      toast.error("Notifications are off for Nepsis Shield. Turn them on in the phone's settings.");
      return;
    }
    toast.error("Couldn't set the reminder. Check that this app may send notifications.");
  }

  // In a browser that can take notifications, every change goes to the server so it can send them on time.
  async function syncPush(next: ReminderPrefs, ask: boolean, key: PrayerTime) {
    setBusy(key);
    try {
      const result = await syncWebPush(enabledTimes(next), ask);
      if ("reason" in result) {
        setPushOn(false);
        if (ask) toast.error(PUSH_PROBLEM[result.reason]);
        return;
      }
      setPushOn(Object.values(next).some((item) => item.enabled));
    } finally {
      setBusy(null);
    }
  }

  async function toggle(key: PrayerTime, checked: boolean) {
    if (!native) {
      const next = { ...reminders, [key]: { ...reminders[key], enabled: checked } };
      savePref(key, { enabled: checked });
      if (push) await syncPush(next, checked, key);
      return;
    }
    setBusy(key);
    try {
      if (checked) {
        await schedule(key, reminders[key].time);
      } else {
        const result = await cancelSystemPrayerReminder(key);
        if (!result.ok) {
          toast.error("Couldn't turn the reminder off. Check the phone's notification settings.");
          return;
        }
        savePref(key, { enabled: false });
        await reminderStatus.refresh();
      }
    } catch {
      toast.error("Couldn't change the reminder. Check that this app may send notifications.");
    } finally {
      setBusy(null);
    }
  }

  async function changeTime(key: PrayerTime, time: string) {
    if (!TIME_PATTERN.test(time)) return;
    savePref(key, { time });
    if (push && pushOn && reminders[key].enabled) {
      await syncPush({ ...reminders, [key]: { ...reminders[key], time } }, false, key);
      return;
    }
    // A reminder that is already on moves to the new time straight away.
    if (native && reminderStatus.scheduled[key]) {
      try {
        await schedule(key, time);
      } catch {
        toast.error("Couldn't move the reminder to the new time.");
      }
    }
  }

  function addToCalendar(key: PrayerTime) {
    const reminder = reminders[key];
    const { start, end } = makeReminderDate(reminder.time);
    const label = prayerLabels[key];
    const ics = createSimpleIcs({
      title: `${label} (Nepsis Shield)`,
      description: key === "scroll" ? "One minute of prayer before the phone." : `Open Nepsis Shield and pray the ${label.toLowerCase()}s.`,
      start,
      end,
      dailyReminder: true,
    });
    downloadTextFile(`${key}-prayer-reminder.ics`, ics, "text/calendar");
    setDownloaded((previous) => ({ ...previous, [key]: reminder.time }));
  }

  function statusLine(key: PrayerTime) {
    const reminder = reminders[key];
    if (native) {
      if (reminderStatus.checking && !reminderStatus.scheduled[key]) return "Checking…";
      return reminderStatus.scheduled[key] ? `Every day at ${displayTime(reminder.time)}` : "Off";
    }
    if (!reminder.enabled) return "Off";
    if (push && pushOn) return `Notification every day at ${displayTime(reminder.time)}`;
    if (downloaded[key] === reminder.time) return "Open the downloaded file to add it to your calendar";
    return "Tap Add to calendar to get the reminder";
  }

  return (
    <Card id="prayer-reminders" className={css.card}>
      <div className={css.header}>
        <div>
          <h3 className={css.title}>Prayer reminders</h3>
          <p className={css.intro}>
            {native || push
              ? "A reminder at the time you choose, every day."
              : "In a browser, reminders go in your calendar app. Turn one on, then add it to your calendar. The Android app sends them as notifications."}
            {push ? " On iPhone, add the app to your Home Screen first." : ""}
          </p>
        </div>
      </div>
      <Separator className={css.separator} />
      <div className={css.list}>
        {(Object.keys(prayerLabels) as PrayerTime[]).filter((key) => key !== "angelus" || settings.westernRite).map((key) => (
          <div key={key} className={css.row}>
            <div className={css.rowMain}>
              <Switch
                aria-label={`${prayerLabels[key]} reminder`}
                aria-describedby={`reminder-status-${key}`}
                checked={isOn(key)}
                disabled={busy !== null}
                onCheckedChange={(checked) => void toggle(key, checked)}
              />
              <div>
                <p className={css.rowLabel}>{prayerLabels[key]}</p>
                {prayerHints[key] ? <p className={css.rowHint}>{prayerHints[key]}</p> : null}
                {/* Not a live region: the switch already says on or off, and the line is read with it as its description. */}
                <p id={`reminder-status-${key}`} className={css.rowHint}>{statusLine(key)}</p>
              </div>
            </div>
            <div className={css.rowControls}>
              <input
                type="time"
                value={reminders[key].time}
                disabled={busy !== null}
                onChange={(event) => void changeTime(key, event.target.value)}
                className={css.time}
                aria-label={`${prayerLabels[key]} reminder time`}
              />
              {!native && reminders[key].enabled && !(push && pushOn) ? (
                <Button
                  type="button"
                  variant="outline"
                  className={css.calendarButton}
                  onClick={() => addToCalendar(key)}
                >
                  Add to calendar
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
