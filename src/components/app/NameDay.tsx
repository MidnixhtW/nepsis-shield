import type { CalendarMode } from "@/lib/settings";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSettings } from "@/hooks/useSettings";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { addDays } from "@/lib/fastingSeasons";
import { createAllDayEventsIcs, downloadTextFile } from "@/lib/ics";
import { nameDayStatus, nextNameDay, type PatronSaint } from "@/lib/nameDay";
import { PATRON_SAINT_CHANGED_EVENT, getPatronSaint, setPatronSaint } from "@/lib/patronSaint";
import { isNativeReminderUnavailable, scheduleSeasonReminders } from "@/lib/systemPrayerReminders";
import { toast } from "sonner";
import { searchNameDaySaints, type NameDaySaint } from "@/content/nameDaySaints";
import { WESTERN_SAINTS } from "@/content/westernSaints";
import { classes } from "@/lib/classes";
import { toastUndo } from "@/lib/undoToast";
import { isMediaFastOn } from "@/lib/mediaFast";
import css from "./NameDay.module.css";
import { ExternalLink } from "@/components/icons";

/** True once native name-day reminders are on, so Today can roll them forward each year. */
const NATIVE_KEY = "nameday:native-reminders";

function nameDayReminder(patron: PatronSaint, calendar: CalendarMode) {
  const date = nextNameDay(patron, new Date(), calendar);
  const at = addDays(date, -1);
  at.setHours(19, 0, 0, 0);
  return { date, reminder: { title: `Tomorrow is your name day: ${patron.name}`, body: `Holy ${patron.name}, pray to God for me.`, at } };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function usePatronSaint() {
  const [patron, setPatron] = useState<PatronSaint | null>(getPatronSaint);
  useEffect(() => {
    const refresh = () => setPatron(getPatronSaint());
    window.addEventListener(PATRON_SAINT_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(PATRON_SAINT_CHANGED_EVENT, refresh);
  }, []);
  return patron;
}

function livesLink(name: string) {
  return `https://www.oca.org/saints/lives?search=${encodeURIComponent(name)}`;
}

/** Settings card: choose your patron saint and their feast (a church date). */
export function PatronSaintSettings() {
  const patron = usePatronSaint();
  const { settings } = useSettings();
  const [name, setName] = useState(patron?.name ?? "");
  const [month, setMonth] = useState(patron?.month ?? 1);
  const [day, setDay] = useState(patron?.day ?? 1);
  // Once a saint is picked from the list, hide the suggestions until the name is typed again.
  const [picked, setPicked] = useState(Boolean(patron));
  const suggestions = useMemo(() => (picked ? [] : searchNameDaySaints(name, WESTERN_SAINTS)), [name, picked]);

  function choose(saint: NameDaySaint) {
    setName(saint.name);
    setMonth(saint.month);
    setDay(saint.day);
    setPicked(true);
    setPatronSaint({ name: saint.name.slice(0, 60), month: saint.month, day: saint.day });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim().slice(0, 60);
    if (!trimmed) return;
    setPatronSaint({ name: trimmed, month, day: Math.min(Math.max(day, 1), 31) });
  }

  async function remind() {
    if (!patron) return;
    const { date, reminder } = nameDayReminder(patron, settings.calendarMode);
    const result = await scheduleSeasonReminders([reminder], "nameday");
    if (result.ok) {
      setStoredItem(NATIVE_KEY, true);
      toast.success("You'll be reminded the evening before your name day.");
      return;
    }
    if (isNativeReminderUnavailable(result)) {
      downloadTextFile(
        "name-day.ics",
        createAllDayEventsIcs([{ uid: "name-day", title: `Name day: ${patron.name}`, description: `Holy ${patron.name}, pray to God for me.`, date, yearly: true }]),
        "text/calendar",
      );
      toast.success("Calendar file downloaded. Open it to add your name day every year.");
      return;
    }
    toast.error("Couldn't set the name-day reminder.");
  }

  return (
    <Card id="patron-saint" className={css.settings}>
      <h3 className={css.settingsTitle}>Patron saint</h3>
      <p className={css.settingsNote}>
        The saint whose name you bear. On your name day, Today greets you and asks their prayers. Type a name and pick your saint, or enter the feast date yourself. The app adjusts it for the Old Calendar.
      </p>
      <form onSubmit={save} className={css.form}>
        <div className={css.field}>
          <Label htmlFor="patron-name">Saint</Label>
          <Input
            id="patron-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setPicked(false);
            }}
            placeholder="Type a name, e.g. Nicholas"
            maxLength={60}
            autoComplete="off"
            aria-controls={suggestions.length ? "patron-suggestions" : undefined}
          />
          {suggestions.length ? (
            <ul id="patron-suggestions" aria-label="Matching saints" className={css.suggestions}>
              {suggestions.map((saint) => (
                <li key={`${saint.name}-${saint.month}-${saint.day}`}>
                  <button
                    type="button"
                    onClick={() => choose(saint)}
                    className={css.suggestion}
                  >
                    <span className={css.suggestionName}>{saint.name}</span>
                    <span className={css.suggestionDate}>{MONTHS[saint.month - 1].slice(0, 3)} {saint.day}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className={css.field}>
          <Label htmlFor="patron-month">Feast month</Label>
          <Select value={String(month)} onValueChange={(value) => setMonth(Number(value))}>
            <SelectTrigger id="patron-month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((label, index) => (
                <SelectItem key={label} value={String(index + 1)}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={css.field}>
          <Label htmlFor="patron-day">Day</Label>
          <Input id="patron-day" type="number" min={1} max={31} value={day} onChange={(event) => setDay(Number(event.target.value))} />
        </div>
        {name.trim() ? <Button type="submit" variant="outline">Save</Button> : null}
      </form>
      {patron ? (
        <div className={css.next}>
          <span className={css.nextLabel}>
            Next name day: <span className={css.nextDate}>{format(nextNameDay(patron, new Date(), settings.calendarMode), "EEEE, MMMM d, yyyy")}</span>
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={() => void remind()}>
            Remind me
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={css.clear}
            onClick={() => {
              const before = patron;
              setPatronSaint(null);
              setName("");
              setPicked(false);
              if (before) {
                toastUndo(`${before.name} was cleared as your patron saint.`, () => {
                  setPatronSaint(before);
                  setName(before.name);
                  setMonth(before.month);
                  setDay(before.day);
                  setPicked(true);
                });
              }
            }}
          >
            Clear
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

/** Today card on the eve of and on your name day. */
export function NameDayCard({ today }: { today: Date }) {
  const patron = usePatronSaint();
  const { settings } = useSettings();
  const status = nameDayStatus(patron, today, settings.calendarMode);
  // After a name day passes, schedule next year's reminder (Android only).
  useEffect(() => {
    // Not during a media fast, when only the rule's reminders come.
    if (patron && getStoredItem<boolean>(NATIVE_KEY) === true && !isMediaFastOn()) {
      void scheduleSeasonReminders([nameDayReminder(patron, settings.calendarMode).reminder], "nameday");
    }
  }, [patron, settings.calendarMode, today]);
  if (!patron || !status) return null;

  return (
    <Card className={css.card} role="region" aria-label="Your name day">
      <h2 className={css.cardTitle}>{status === "today" ? "Your name day" : "Your name day is tomorrow"}</h2>
      <p className={css.cardSaint}>{patron.name}</p>
      <p className={classes("scripture-text", css.cardPrayer)}>Holy {patron.name.replace(/^St\.?\s+/i, "")}, pray to God for me.</p>
      {status === "today" ? <p className={classes("scripture-text", css.cardPrayer)}>Many years!</p> : null}
      <p className={css.cardNote}>
        {status === "today"
          ? "Go to the Divine Liturgy or Vespers today, and read the life of your patron."
          : "Prepare to keep the feast: read the life of your patron and plan to attend the services."}
      </p>
      <Button asChild variant="outline" size="sm" className={css.cardLink}>
        <a href={livesLink(patron.name)} target="_blank" rel="noopener noreferrer">
          Read their life <ExternalLink aria-hidden className={css.linkIcon} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Button>
    </Card>
  );
}
