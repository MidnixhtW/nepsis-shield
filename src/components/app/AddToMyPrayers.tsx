import { toast } from "sonner";
import { Check, Plus } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { recommendedTime, type PrayerTime } from "@/content/dailyPrayerSteps";
import { useDailyRhythm } from "@/lib/dailyHabits";
import { addMyPrayer, removeMyPrayer, restoreMyPrayer, useMyPrayers, type AddablePrayer } from "@/lib/myPrayers";
import { nextHour, type Fit } from "@/lib/prayerPlacement";
import { toastUndo } from "@/lib/undoToast";
import { classes } from "@/lib/classes";
import css from "./AddToMyPrayers.module.css";

/** The hour a prayer joins: its own, or for a prayer that fits any hour, the next prayers not yet said today. */
export function useHourFor() {
  const rhythm = useDailyRhythm();
  return (fit: Fit): PrayerTime => (fit.hour === "any" ? nextHour(recommendedTime(), rhythm.today.prayers) : fit.hour);
}

// "Add to my prayers": puts this prayer in the person's daily prayers, in its place in the order, without asking where.
// Once added it reads "In my morning prayers", and tapping it again takes it out, with Undo.
export function AddToMyPrayers({ prayer, className }: { prayer: AddablePrayer | null | undefined; className?: string }) {
  const list = useMyPrayers();
  const hourFor = useHourFor();
  if (!prayer) return null;
  const added = list.find((item) => item.id === prayer.id);

  function toggle() {
    if (!prayer) return;
    if (added) {
      const removed = removeMyPrayer(prayer.id);
      if (removed) toastUndo(`${prayer.title} was taken out of your ${removed.item.hour} prayers.`, () => restoreMyPrayer(removed.item, removed.index));
      return;
    }
    const hour = hourFor(prayer.fit);
    addMyPrayer(prayer, hour);
    toast(`${prayer.title} is now in your ${hour} prayers.`);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-pressed={!!added}
      aria-label={added ? `${prayer.title}: in my ${added.hour} prayers. Take it out` : `Add ${prayer.title} to my prayers`}
      className={classes(css.add, added && css.added, className)}
      onClick={toggle}
    >
      {added ? <Check aria-hidden /> : <Plus aria-hidden />}
      <span>{added ? `In my ${added.hour} prayers` : "Add to my prayers"}</span>
    </Button>
  );
}
