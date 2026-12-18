import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { buildFlow, type PrayerTime } from "@/content/dailyPrayerSteps";
import { useSettings } from "@/hooks/useSettings";
import { usePrayerReminderStatus } from "@/hooks/usePrayerReminderStatus";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { HOURS, useMyPrayers, usePrayerCatalog, withAddedPrayers } from "@/lib/myPrayers";
import { savedPrayerMode } from "@/lib/prayerLength";
import { REMINDER_PREFS_KEY, turnOnPrayerReminder } from "@/lib/prayerReminderPrefs";
import { getStoredRuleOfVigilance } from "@/lib/ruleOfVigilance";
import {
  ANCHOR_LABELS,
  LONG_HOUR_MINUTES,
  PRIEST_NOTE_MAX,
  RULE_ANCHORS,
  hourPlan,
  minutesForSteps,
  planForAnchor,
  setHourPlan,
  updateRuleSchedule,
  useRuleSchedule,
  type RuleAnchor,
} from "@/lib/ruleSchedule";
import { nativeRemindersAvailable } from "@/lib/systemPrayerReminders";
import css from "./RuleSchedule.module.css";

const HOUR_TITLES: Record<PrayerTime, string> = { morning: "Morning prayers", evening: "Evening prayers", night: "Night prayers" };
const REMINDER_NAMES: Record<PrayerTime, string> = { morning: "Morning prayer", evening: "Evening prayer", night: "Night prayer" };

function displayTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const at = new Date();
  at.setHours(hours || 0, minutes || 0, 0, 0);
  return at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

type SavedReminders = Partial<Record<PrayerTime, { enabled: boolean; time: string }>>;

// In a browser, Settings turns reminders on, so the time chosen here is waiting there. A reminder already on keeps its time.
function keepTimeForSettings(hour: PrayerTime, time: string) {
  const saved = getStoredItem<SavedReminders>(REMINDER_PREFS_KEY) ?? {};
  if (!saved[hour]?.enabled) setStoredItem(REMINDER_PREFS_KEY, { ...saved, [hour]: { enabled: false, time } });
}

// When each hour of the rule is prayed, one reminder at that moment if the person wants it, the rule's note that it
// was set with a priest, and a printable copy. Shown on Me, Rule of prayer, under the rule's steps.
export function RuleSchedule({ ruleSteps }: { ruleSteps: Array<{ id: string; label: string }> }) {
  const schedule = useRuleSchedule();
  const myPrayers = useMyPrayers();
  const catalog = usePrayerCatalog(myPrayers.length > 0);
  const { settings } = useSettings();
  const native = nativeRemindersAvailable();
  const reminders = usePrayerReminderStatus();
  const [busy, setBusy] = useState<PrayerTime | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // The daily prayers at the saved length, with the added prayers in their places, as they are prayed.
  const flows = useMemo(() => {
    const mode = savedPrayerMode();
    const day = new Date();
    return Object.fromEntries(
      HOURS.map((hour) => {
        const base = buildFlow(hour, mode, { day, calendar: settings.calendarMode });
        const steps = mode === "short" || mode === "standard" || mode === "long" ? withAddedPrayers(base, myPrayers, catalog, hour) : base;
        return [hour, { steps, minutes: mode === "watch" ? 1 : minutesForSteps(steps) }];
      }),
    ) as Record<PrayerTime, { steps: ReturnType<typeof withAddedPrayers>; minutes: number }>;
  }, [myPrayers, catalog, settings.calendarMode]);

  // Said once: from the first time a long hour is seen, it is not shown again on a later visit.
  const long = HOURS.some((hour) => flows[hour].minutes > LONG_HOUR_MINUTES);
  useEffect(() => {
    if (long && !schedule.longNoteShown) {
      setNoteOpen(true);
      updateRuleSchedule({ longNoteShown: true });
    }
  }, [long, schedule.longNoteShown]);

  async function remind(hour: PrayerTime, time: string) {
    setBusy(hour);
    try {
      const result = await turnOnPrayerReminder(hour, time);
      if (result.ok) {
        toast.success(`${REMINDER_NAMES[hour]} reminder set for ${displayTime(time)}.`);
        await reminders.refresh();
      } else {
        toast.error(
          "reason" in result && result.reason === "permission-denied"
            ? "Notifications are off for Nepsis Shield. Turn them on in the phone's settings."
            : "Couldn't set the reminder.",
        );
      }
    } finally {
      setBusy(null);
    }
  }

  const vigilance = getStoredRuleOfVigilance();

  return (
    <Card className={css.card} role="region" aria-labelledby="rule-schedule-title">
      <h2 id="rule-schedule-title" ref={titleRef} tabIndex={-1} className={css.title}>When you pray</h2>
      <p className={css.intro}>Tie each hour to a moment you already have. One reminder for each, if you want one.</p>

      {noteOpen ? (
        <div className={css.longNote} role="note">
          <p className={css.longText}>This is a long rule. It is worth asking your priest about it.</p>
          <Button type="button" variant="ghost" onClick={() => {
              setNoteOpen(false);
              // The button goes with the note, so focus returns to the card's heading.
              titleRef.current?.focus();
            }}>
            Dismiss
          </Button>
        </div>
      ) : null}

      <Separator className={css.separator} />

      <div className={css.hours}>
        {HOURS.map((hour) => {
          const plan = hourPlan(schedule, hour);
          const on = reminders.scheduled[hour]?.time;
          return (
            <section key={hour} className={css.hour} aria-labelledby={`rule-hour-${hour}`}>
              <div className={css.hourHead}>
                <h3 id={`rule-hour-${hour}`} className={css.hourTitle}>{HOUR_TITLES[hour]}</h3>
                <span className={css.minutes}>About {flows[hour].minutes} min</span>
              </div>
              <div className={css.fields}>
                <div className={css.field}>
                  <label htmlFor={`rule-${hour}-anchor`} className={css.fieldLabel}>When will you pray this?</label>
                  <select
                    id={`rule-${hour}-anchor`}
                    value={plan.anchor}
                    className={css.select}
                    onChange={(event) => setHourPlan(hour, planForAnchor(event.target.value as RuleAnchor, plan.time))}
                  >
                    {RULE_ANCHORS.map((anchor) => (
                      <option key={anchor} value={anchor}>{ANCHOR_LABELS[anchor]}</option>
                    ))}
                  </select>
                </div>
                <div className={css.field}>
                  <label htmlFor={`rule-${hour}-time`} className={css.fieldLabel}>Time</label>
                  <input
                    id={`rule-${hour}-time`}
                    type="time"
                    value={plan.time}
                    className={css.time}
                    onChange={(event) => setHourPlan(hour, { anchor: plan.anchor, time: event.target.value })}
                  />
                </div>
              </div>
              {native ? (
                <div className={css.remind}>
                  {on === plan.time ? (
                    <p role="status" className={css.status}>Reminder on at {displayTime(plan.time)}</p>
                  ) : (
                    <Button type="button" variant="outline" disabled={busy !== null} onClick={() => void remind(hour, plan.time)}>
                      {on ? `Move the reminder to ${displayTime(plan.time)}` : `Remind me at ${displayTime(plan.time)}`}
                    </Button>
                  )}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      {!native ? (
        <div className={css.webRemind}>
          <Button asChild variant="outline">
            <Link to="/settings#prayer-reminders" onClick={() => HOURS.forEach((hour) => keepTimeForSettings(hour, hourPlan(schedule, hour).time))}>
              Set reminders in Settings
            </Link>
          </Button>
          <p className={css.status}>The times you chose here are filled in there.</p>
        </div>
      ) : null}

      <Separator className={css.separator} />

      <div className={css.priest}>
        <label className={css.priestRow}>
          <span className={css.priestLabel}>Set with my priest</span>
          <Switch checked={!!schedule.withPriest} onCheckedChange={(checked) => updateRuleSchedule({ withPriest: checked })} />
        </label>
        {schedule.withPriest ? (
          <div className={css.field}>
            <label htmlFor="rule-priest-note" className={css.fieldLabel}>Note (optional)</label>
            <Input
              id="rule-priest-note"
              value={schedule.priestNote ?? ""}
              maxLength={PRIEST_NOTE_MAX}
              placeholder="For example, who and when"
              onChange={(event) => updateRuleSchedule({ priestNote: event.target.value })}
            />
          </div>
        ) : null}
      </div>

      <div className={css.printAction}>
        <Button type="button" variant="outline" onClick={() => window.print()}>
          Print or save
        </Button>
        <p className={css.printHint}>The whole rule on one page, in the order it is prayed. Choose Save as PDF to keep a copy.</p>
      </div>

      {/* Only this sheet prints: the rule in the order it is prayed, with the added prayers in their places. */}
      <section className="rule-print" aria-hidden>
        <p className="rule-print-title">Rule of prayer</p>
        {vigilance ? <p className="rule-print-subtitle">{vigilance.title}</p> : null}
        {schedule.withPriest ? (
          <p className="rule-print-priest">Set with my priest{schedule.priestNote ? `. ${schedule.priestNote}` : ""}</p>
        ) : null}
        {HOURS.map((hour) => {
          const plan = hourPlan(schedule, hour);
          return (
            <div key={hour} className="rule-print-hour">
              <h2>{HOUR_TITLES[hour]}</h2>
              <p className="rule-print-when">
                {ANCHOR_LABELS[plan.anchor]}, {displayTime(plan.time)}
              </p>
              <ol>
                {flows[hour].steps.map((step, index) => (
                  <li key={`${step.title}-${index}`}>{step.title}{step.added ? " (added)" : ""}</li>
                ))}
              </ol>
            </div>
          );
        })}
        {ruleSteps.length ? (
          <div className="rule-print-hour">
            <h2>Through the day</h2>
            <ol>
              {ruleSteps.map((step) => (
                <li key={step.id}>{step.label}</li>
              ))}
            </ol>
          </div>
        ) : null}
      </section>
    </Card>
  );
}
