import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { addDays, upcomingFasts, type ChurchCalendar, type SeasonInstance } from "@/lib/fastingSeasons";
import { createAllDayEventsIcs, downloadTextFile } from "@/lib/ics";
import { isNativeReminderUnavailable, scheduleSeasonReminders } from "@/lib/systemPrayerReminders";
import { toast } from "sonner";
import { InviteToPray } from "@/components/app/InviteToPray";
import { isMediaFastOn } from "@/lib/mediaFast";
import css from "./SeasonActions.module.css";

// "the Nativity Fast", but "Great Lent" and "Holy Week". The same as fastWithArticle in churchGuide.ts, kept here so
// Today does not load the guide's saint and feast lists.
function fastWithArticle(id: SeasonInstance["id"], name: string, capital = false) {
  if (id === "great-lent" || id === "holy-week" || id === "paschal") return name;
  return `${capital ? "The" : "the"} ${name}`;
}

/** True once native fast reminders are on, so they can be rolled forward each time the app opens. */
const FAST_REMINDERS_KEY = "fasting-journeys:native-reminders";

function fastReminders(today: Date, calendar: ChurchCalendar) {
  return upcomingFasts(today, calendar).map((season) => {
    const at = addDays(season.start, -1);
    at.setHours(19, 0, 0, 0);
    return { season, title: `${season.name} begins tomorrow`, body: season.summary, at };
  });
}

/** Moves the phone's fast reminders on to the next year of fasts, for someone who has turned them on. */
export function rollFastReminders(today: Date, calendar: ChurchCalendar) {
  // During a media fast only the rule's reminders come.
  if (getStoredItem<boolean>(FAST_REMINDERS_KEY) !== true || isMediaFastOn()) return;
  void scheduleSeasonReminders(fastReminders(today, calendar));
}

// Invite others into the season: a link that opens the season's own page on a friend's phone.
export function ShareSeasonButton({ season }: { season: SeasonInstance }) {
  const name = fastWithArticle(season.id, season.name);
  return (
    <InviteToPray
      invitation={{
        title: fastWithArticle(season.id, season.name, true),
        text: `Keep ${name} with me. Each day has a short prayer and practice, free and with no account.`,
        path: `/fasts/${season.id}`,
      }}
    />
  );
}

// Android app: notifications the evening before each fast. Website: a calendar file with the fasts.
export function FastRemindersButton({ today, calendar }: { today: Date; calendar: ChurchCalendar }) {
  const [nativeOn, setNativeOn] = useState(() => getStoredItem<boolean>(FAST_REMINDERS_KEY) === true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (nativeOn) rollFastReminders(today, calendar);
  }, [nativeOn, today, calendar]);

  async function enable() {
    setBusy(true);
    try {
      const reminders = fastReminders(today, calendar);
      const result = await scheduleSeasonReminders(reminders);
      if (result.ok) {
        setStoredItem(FAST_REMINDERS_KEY, true);
        setNativeOn(true);
        toast.success(`You'll be reminded the evening before each fast (${reminders.length} in the next year).`);
        return;
      }
      if (isNativeReminderUnavailable(result)) {
        const ics = createAllDayEventsIcs(
          reminders.map(({ season }) => ({
            uid: season.key,
            title: season.name,
            description: `${season.summary} ${season.fastingNote}`,
            date: season.start,
          })),
        );
        downloadTextFile("orthodox-fasts.ics", ics, "text/calendar");
        toast.success("Calendar file downloaded. Open it to add the fasts, with an alert the evening before each.");
        return;
      }
      toast.error(
        "reason" in result && result.reason === "permission-denied"
          ? "Notifications are off for Nepsis Shield. Turn them on in the phone's settings."
          : "Couldn't set fast reminders.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (nativeOn) {
    return (
      <p className={css.remindersOn}>
        Fast reminders are on
      </p>
    );
  }
  return (
    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void enable()}>
      Remind me when fasts begin
    </Button>
  );
}
