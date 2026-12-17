import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { turnOnPrayerReminder } from "@/lib/prayerReminderPrefs";
import { getScheduledPrayerReminders, nativeRemindersAvailable } from "@/lib/systemPrayerReminders";
import { webPushActive, webPushSupported } from "@/lib/webPush";
import { Link } from "react-router";
import { toast } from "sonner";
import css from "./ReminderOffer.module.css";

const DISMISSED_KEY = "reminder-offer:dismissed";

// Once, for someone with no prayer reminder yet. In the Android app: one tap for morning prayers at a time they
// choose. On the website: a link to the reminder settings, where the browser asks for permission and iPhone users are
// told to add the app to the Home Screen first. "No thanks" puts it away for good; Settings has every reminder.
export function ReminderOffer() {
  const [show, setShow] = useState<"native" | "web" | null>(null);
  const [time, setTime] = useState("07:00");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getStoredItem<boolean>(DISMISSED_KEY)) return;
    let alive = true;
    if (nativeRemindersAvailable()) {
      void getScheduledPrayerReminders()
        .then((scheduled) => {
          if (alive && !Object.values(scheduled).some(Boolean)) setShow("native");
        })
        .catch(() => {});
    } else if (webPushSupported()) {
      void webPushActive()
        .then((active) => {
          if (alive && !active) setShow("web");
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, []);

  if (!show) return null;

  function putAway() {
    setStoredItem(DISMISSED_KEY, true);
    setShow(null);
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
        ? "Notifications are off for Nepsis Shield. Turn them on in the phone's settings."
        : "Couldn't set the reminder.",
    );
  }

  if (show === "web") {
    return (
      <Card className={css.card} role="region" aria-label="Prayer reminders">
        <div>
          <p className={css.title}>Want reminders to pray?</p>
          <p className={css.text}>Pick a time for morning, evening or night prayers and get one notification a day.</p>
        </div>
        <div className={css.actions}>
          <Button type="button" variant="ghost" size="sm" onClick={putAway}>
            No thanks
          </Button>
          <Button asChild size="sm">
            <Link to="/settings#prayer-reminders" onClick={putAway}>
              Set reminders
            </Link>
          </Button>
        </div>
      </Card>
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
