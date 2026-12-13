import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { turnOnPrayerReminder } from "@/lib/prayerReminderPrefs";
import { getScheduledPrayerReminders, nativeRemindersAvailable } from "@/lib/systemPrayerReminders";
import { toast } from "sonner";
import css from "./ReminderOffer.module.css";

const DISMISSED_KEY = "reminder-offer:dismissed";

// Once, in the Android app, for someone with no prayer reminder yet: one tap for morning prayers at a time they
// choose. "No thanks" puts it away for good; Settings has every reminder.
export function ReminderOffer() {
  const [show, setShow] = useState(false);
  const [time, setTime] = useState("07:00");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!nativeRemindersAvailable() || getStoredItem<boolean>(DISMISSED_KEY)) return;
    let alive = true;
    void getScheduledPrayerReminders()
      .then((scheduled) => {
        if (alive && !Object.values(scheduled).some(Boolean)) setShow(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!show) return null;

  function putAway() {
    setStoredItem(DISMISSED_KEY, true);
    setShow(false);
  }

  async function turnOn() {
    setBusy(true);
    const result = await turnOnPrayerReminder("morning", time);
    setBusy(false);
    if (result.ok) {
      toast.success(`Morning prayer reminder set for ${time}.`);
      putAway();
      return;
    }
    toast.error(
      "reason" in result && result.reason === "permission-denied"
        ? "Notifications are turned off for Nepsis Shield. Allow them in your phone's settings."
        : "Couldn't set the reminder.",
    );
  }

  return (
    <Card className={css.card} role="region" aria-label="Morning prayer reminder">
      <div>
        <p className={css.title}>A reminder for morning prayers?</p>
        <p className={css.text}>One notification a day, at the time you choose. Change it any time in Settings.</p>
      </div>
      <div className={css.actions}>
        <input
          type="time"
          value={time}
          aria-label="Reminder time"
          onChange={(event) => setTime(event.target.value || time)}
          className={css.time}
        />
        <Button type="button" variant="ghost" size="sm" onClick={putAway}>
          No thanks
        </Button>
        <Button type="button" size="sm" disabled={busy} onClick={() => void turnOn()}>
          Turn on
        </Button>
      </div>
    </Card>
  );
}
