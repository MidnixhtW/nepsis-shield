import { useEffect, useState } from "react";
import { Close } from "@/components/icons";
import { GoldIcon } from "@/components/app/GoldIcon";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { turnOnPrayerReminder } from "@/lib/prayerReminderPrefs";
import { ruleReminderTime } from "@/lib/ruleSchedule";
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
  const [time, setTime] = useState(() => ruleReminderTime("morning"));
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

  // The mockup's notice banner: a wine panel with the gold double line, a gold mark, two lines and a close button. It
  // is the one notice on Today, and its action is a plain link, so Today's one red action stays Begin.
  return (
    <section className={css.banner} aria-labelledby="reminder-offer-title">
      <span aria-hidden className={css.medallion}>
        <GoldIcon name="bell" className={css.medallionIcon} />
      </span>
      <div className={css.bannerWords}>
        <p id="reminder-offer-title" className={css.bannerTitle}>
          {show === "web" ? "Reminders to pray" : "A reminder for morning prayers?"}
        </p>
        {show === "web" ? (
          <p className={css.bannerText}>
            Pick a time for morning, evening or night prayers and get one notification a day.{" "}
            <Link to="/settings#prayer-reminders" onClick={putAway} className={css.bannerLink}>
              Set reminders
            </Link>
          </p>
        ) : (
          <>
            <p className={css.bannerText}>One notification a day, at the time you choose. Change it any time in Settings.</p>
            <div className={css.bannerActions}>
              <input
                type="time"
                value={time}
                aria-label="Reminder time"
                onChange={(event) => setTime(event.target.value || time)}
                className={css.bannerTime}
              />
              <button type="button" disabled={busy} onClick={() => void turnOn()} className={css.bannerButton}>
                Turn on
              </button>
            </div>
          </>
        )}
      </div>
      <button type="button" onClick={putAway} aria-label="No thanks, hide reminders" className={css.close}>
        <Close className={css.closeIcon} />
      </button>
    </section>
  );
}
