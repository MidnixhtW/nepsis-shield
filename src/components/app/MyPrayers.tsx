import { useMemo, useState } from "react";
import { Trash } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import type { PrayerTime } from "@/content/dailyPrayerSteps";
import { useSettings } from "@/hooks/useSettings";
import {
  CATALOG_GROUPS,
  HOURS,
  inPrayerOrder,
  moveMyPrayer,
  removeMyPrayer,
  restoreMyPrayer,
  useMyPrayers,
  usePrayerCatalog,
} from "@/lib/myPrayers";
import type { AddSlot } from "@/lib/prayerPlacement";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { toastUndo } from "@/lib/undoToast";
import css from "./MyPrayers.module.css";

const HOUR_TITLES: Record<PrayerTime, string> = { morning: "Morning prayers", evening: "Evening prayers", night: "Night prayers" };

// Where in the order each one is said, in the words of the prayer book.
const SLOT_PLACES: Record<AddSlot, string> = {
  opening: "With the opening prayers",
  psalms: "With the psalms",
  troparia: "With the troparia",
  hour: "With the prayers of the hour",
  intercessions: "With the intercessions",
  departed: "With the prayers for the departed",
  theotokos: "With the prayers to the Theotokos",
  saints: "With the prayers to the saints",
  other: "Before the dismissal",
};

function normalize(text: string) {
  return text.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

// The prayers the person added to their morning, evening and night prayers, in the order they are said, and
// "Add a prayer" to choose one from every prayer in the app. Shown on Me, Rule of prayer.
export function MyPrayers() {
  const list = useMyPrayers();
  const [picking, setPicking] = useState(false);
  const ordered = inPrayerOrder(list);

  return (
    <Card className={css.card} role="region" aria-labelledby="my-prayers">
      <div className={css.header}>
        <div>
          <h2 id="my-prayers" className={css.title}>My added prayers</h2>
          <p className={css.intro}>
            Prayers you add go in their own place in your morning, evening or night prayers at the Short, Standard and Longer
            lengths. Add a few at a time, and talk them over with your priest.
          </p>
        </div>
        <Button type="button" variant="outline" className={css.addButton} onClick={() => setPicking(true)}>
          Add a prayer
        </Button>
      </div>

      <Separator className={css.separator} />

      {ordered.length ? (
        <div className={css.hours}>
          {HOURS.map((hour) => {
            const inHour = ordered.filter((item) => item.hour === hour);
            if (!inHour.length) return null;
            return (
              <section key={hour} aria-labelledby={`my-prayers-${hour}`}>
                <h3 id={`my-prayers-${hour}`} className={css.hourTitle}>{HOUR_TITLES[hour]}</h3>
                <ol className={css.list}>
                  {inHour.map((item) => (
                    <li key={item.id} className={css.item}>
                      <span className={css.itemText}>
                        <span className={css.itemTitle}>{item.title}</span>
                        <span className={css.itemPlace}>{SLOT_PLACES[item.slot]}</span>
                      </span>
                      <span className={css.itemTools}>
                        <select
                          aria-label={`Move ${item.title} to`}
                          value={item.hour}
                          className={css.move}
                          onChange={(event) => moveMyPrayer(item.id, event.target.value as PrayerTime)}
                        >
                          {HOURS.map((option) => (
                            <option key={option} value={option}>{HOUR_TITLES[option]}</option>
                          ))}
                        </select>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const removed = removeMyPrayer(item.id);
                            if (removed) toastUndo(`${item.title} was taken out of your ${item.hour} prayers.`, () => restoreMyPrayer(removed.item, removed.index));
                          }}
                        >
                          <Trash aria-hidden />
                          <span className="sr-only">Take out {item.title}</span>
                        </Button>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      ) : (
        <p className={css.empty}>
          None yet. Use "Add to my prayers" under any prayer in the app, or choose one with "Add a prayer".
        </p>
      )}

      <Dialog open={picking} onOpenChange={setPicking}>
        {picking ? <PrayerPicker /> : null}
      </Dialog>
    </Card>
  );
}

function PrayerPicker() {
  const catalog = usePrayerCatalog();
  const { settings } = useSettings();
  const easternCatholic = isEasternCatholic(getTradition(settings));
  const [query, setQuery] = useState("");
  const words = normalize(query).split(" ").filter(Boolean);
  const shown = useMemo(
    () =>
      (catalog ?? []).filter((prayer) => {
        if (prayer.westernOnly && !settings.westernRite) return false;
        if (prayer.orthodoxOnly && easternCatholic) return false;
        const haystack = normalize(`${prayer.title} ${prayer.group} ${prayer.lines.join(" ")}`);
        return words.every((word) => haystack.includes(word));
      }),
    // words is derived from query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, query, settings.westernRite, easternCatholic],
  );

  return (
    <DialogContent className={css.picker}>
      <DialogHeader>
        <DialogTitle>Add a prayer</DialogTitle>
        <DialogDescription>Each one goes in its own place in your prayers. You can move it later.</DialogDescription>
      </DialogHeader>
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Search prayers"
        placeholder="Search prayers"
      />
      {!catalog ? (
        <p role="status" className={css.empty}>Opening the prayers…</p>
      ) : shown.length ? (
        <div className={css.groups}>
          {CATALOG_GROUPS.map((group) => {
            const inGroup = shown.filter((prayer) => prayer.group === group);
            if (!inGroup.length) return null;
            return (
              <section key={group} aria-label={group}>
                <h3 className={css.groupTitle}>{group}</h3>
                <ul className={css.list}>
                  {inGroup.map((prayer) => (
                    <li key={prayer.id} className={css.pickRow}>
                      <span className={css.itemTitle}>{prayer.title}</span>
                      <AddToMyPrayers prayer={prayer} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <p role="status" className={css.empty}>Nothing found for "{query}".</p>
      )}
    </DialogContent>
  );
}
