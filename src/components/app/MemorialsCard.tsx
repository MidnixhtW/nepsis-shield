import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { COMMEMORATIONS_CHANGED_EVENT, getCommemorations } from "@/lib/commemorations";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { addDays } from "@/lib/fastingSeasons";
import { createAllDayEventsIcs, downloadTextFile } from "@/lib/ics";
import { daysUntil, memorialsFor, soulSaturdays, type Memorial } from "@/lib/memorials";
import { isNativeReminderUnavailable, scheduleSeasonReminders } from "@/lib/systemPrayerReminders";
import { toast } from "sonner";
import { isMediaFastOn } from "@/lib/mediaFast";
import css from "./MemorialsCard.module.css";

/** Show the card when a memorial is this close. */
const SOON_DAYS = 7;
const NATIVE_KEY = "memorials:native-reminders";

function upcoming(today: Date, withinDays: number) {
  const { departed } = getCommemorations();
  if (!departed.length) return [];
  const personal = departed.flatMap((entry) => memorialsFor(entry.name, entry.reposed, today, withinDays));
  return [...personal, ...soulSaturdays(today, withinDays)].sort((a, b) => a.date.getTime() - b.date.getTime());
}

function memorialTitle(memorial: Memorial) {
  return memorial.name ? `${memorial.label} for ${memorial.name}` : memorial.label;
}

function reminderList(today: Date) {
  return upcoming(today, 365).map((memorial) => {
    const at = addDays(memorial.date, -1);
    at.setHours(19, 0, 0, 0);
    return {
      memorial,
      title: `Tomorrow: ${memorialTitle(memorial)}`,
      body: "Remember the departed in prayer. Ask your priest about a memorial service.",
      at,
    };
  });
}

function relativeDay(today: Date, date: Date) {
  const days = daysUntil(today, date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return format(date, "EEEE, MMM d");
}

// Upcoming memorial days (3rd, 9th, 40th, anniversaries, Saturdays of Souls) for names on the departed list.
export function MemorialsCard({ today }: { today: Date }) {
  const [version, setVersion] = useState(0);
  const [nativeOn, setNativeOn] = useState(() => getStoredItem<boolean>(NATIVE_KEY) === true);
  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener(COMMEMORATIONS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(COMMEMORATIONS_CHANGED_EVENT, refresh);
  }, []);
  // Native reminders roll forward each time Today opens, except during a media fast, when only the rule's reminders come.
  useEffect(() => {
    if (nativeOn && !isMediaFastOn()) void scheduleSeasonReminders(reminderList(today), "memorials");
  }, [nativeOn, today, version]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const soon = useMemo(() => upcoming(today, SOON_DAYS), [today, version]);
  if (!soon.length) return null;

  async function remind() {
    const reminders = reminderList(today);
    const result = await scheduleSeasonReminders(reminders, "memorials");
    if (result.ok) {
      setStoredItem(NATIVE_KEY, true);
      setNativeOn(true);
      toast.success("You'll be reminded the evening before each memorial day.");
      return;
    }
    if (isNativeReminderUnavailable(result)) {
      const ics = createAllDayEventsIcs(
        reminders.map(({ memorial }) => ({
          uid: `memorial-${memorial.label}-${memorial.name ?? "souls"}-${format(memorial.date, "yyyyMMdd")}`.replace(/\s+/g, "-"),
          title: memorialTitle(memorial),
          description: "Remember the departed in prayer. Ask your priest about a memorial service.",
          date: memorial.date,
        })),
      );
      downloadTextFile("memorial-days.ics", ics, "text/calendar");
      toast.success("Calendar file downloaded. Open it to add the memorial days.");
      return;
    }
    toast.error("Couldn't set memorial reminders.");
  }

  return (
    <Card className={css.card} role="region" aria-label="Remembering the departed">
      <h2 className={css.title}>Remembering the departed</h2>
      <ul className={css.list}>
        {soon.map((memorial) => (
          <li key={`${memorialTitle(memorial)}-${memorial.date.toISOString()}`} className={css.item}>
            <span className={css.when}>{relativeDay(today, memorial.date)}</span>
            <span className={css.what}>, {memorialTitle(memorial)}</span>
          </li>
        ))}
      </ul>
      <p className={css.text}>
        Pray for them by name: “Give rest, O Lord, to the soul of Thy servant.” Ask your priest about a memorial service, and bring kolyva if your parish keeps the custom.
      </p>
      <div className={css.actions}>
        <Button asChild variant="outline" size="sm">
          <Link to="/pray?tab=services&service=panikhida">Pray the Panikhida</Link>
        </Button>
        <Button asChild variant="ghost" size="sm">
          <Link to="/me?tab=names">Open names</Link>
        </Button>
        {nativeOn ? (
          <span className={css.status}>
            Memorial reminders are on
          </span>
        ) : (
          <Button type="button" variant="ghost" size="sm" onClick={() => void remind()}>
            Remind me of memorial days
          </Button>
        )}
      </div>
    </Card>
  );
}
