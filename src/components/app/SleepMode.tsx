import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Reset } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { markHabitComplete } from "@/lib/dailyHabits";
import { toast } from "sonner";
import { classes } from "@/lib/classes";
import css from "./SleepMode.module.css";

const STORE_KEY = "sleep-mode:v1";
const durations = [3, 5, 10, 20] as const;

const steps = [
  {
    title: "Settle",
    body: "Put the phone down if you can. Breathe slowly and make the sign of the Cross.",
  },
  {
    title: "Evening prayer",
    body: "O Lord our God, forgive me all the sins I have committed this day in word, deed, and thought; for Thou art good and lovest mankind.",
  },
  {
    title: "Entrust the night",
    body: "Into Thy hands, O Lord Jesus Christ, I commend my soul and body. Bless me, have mercy on me, and grant me peaceful sleep.",
  },
  {
    title: "Jesus Prayer",
    body: "Lord Jesus Christ, Son of God, have mercy on me, a sinner. Repeat slowly until the timer ends or you fall asleep.",
  },
];

type SleepStore = {
  completedDates: string[];
  preferredMinutes: typeof durations[number];
};

function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function readStore(): SleepStore {
  return getStoredItem<SleepStore>(STORE_KEY) ?? { completedDates: [], preferredMinutes: 5 };
}

function saveStore(store: SleepStore) {
  setStoredItem(STORE_KEY, store);
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

export function SleepMode() {
  const [store, setStore] = useState(readStore);
  const [minutes, setMinutes] = useState<typeof durations[number]>(store.preferredMinutes);
  const [remaining, setRemaining] = useState(store.preferredMinutes * 60);
  const [running, setRunning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [dimmed, setDimmed] = useState(false);

  const today = todayKey();
  const completedToday = store.completedDates.includes(today);
  const totalSeconds = minutes * 60;
  const progress = Math.round(((totalSeconds - remaining) / totalSeconds) * 100);
  const step = steps[stepIndex];

  // A new length starts afresh. Pausing keeps the time left; the length cannot change while the timer runs.
  useEffect(() => {
    setRemaining(minutes * 60);
  }, [minutes]);

  // The time left is worked out from a Date.now() mark taken at Start, as the stillness timer does, so a locked or
  // suspended phone loses no time: the next tick catches up.
  const remainingRef = useRef(remaining);
  remainingRef.current = remaining;
  useEffect(() => {
    if (!running) return;
    const startedAt = Date.now();
    const startRemaining = remainingRef.current;
    const tick = () => setRemaining(Math.max(0, startRemaining - Math.floor((Date.now() - startedAt) / 1000)));
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  // Finish once, after the countdown reaches zero (not inside the state update, which React may run twice).
  const completeNightRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (!running || remaining > 0) return;
    setRunning(false);
    completeNightRef.current();
  }, [running, remaining]);

  function updateStore(next: SleepStore) {
    setStore(next);
    saveStore(next);
  }

  function updateMinutes(value: typeof durations[number]) {
    setMinutes(value);
    updateStore({ ...store, preferredMinutes: value });
  }

  completeNightRef.current = completeNight;
  function completeNight() {
    const nextDates = store.completedDates.includes(today)
      ? store.completedDates
      : [today, ...store.completedDates].slice(0, 60);
    updateStore({ ...store, completedDates: nextDates, preferredMinutes: minutes });
    markHabitComplete("prayer", true);
    toast.success("Sleep mode has ended. Good night.");
  }

  function resetTimer() {
    setRunning(false);
    setRemaining(minutes * 60);
  }

  const recentCount = useMemo(() => store.completedDates.slice(0, 7).length, [store.completedDates]);

  return (
    <Card className={classes(css.card, dimmed && css.cardDimmed)}>
      <div className={css.top}>
        <div>
          <p className={classes(css.intro, dimmed && css.dimmedText)}>
            Short prayers for the night, a dimmed screen and a Jesus Prayer timer.
          </p>
        </div>
        <div className={css.topActions}>
          <Button type="button" variant={dimmed ? "secondary" : "outline"} onClick={() => setDimmed((v) => !v)}>
            {dimmed ? "Brighten" : "Dim"}
          </Button>
          <Button type="button" variant={completedToday ? "secondary" : "default"} onClick={completeNight}>
            {completedToday ? "Done tonight" : "Mark done"}
          </Button>
        </div>
      </div>

      <Separator className={classes(css.separator, dimmed && css.separatorDimmed)} />

      <div className={css.layout}>
        <div>
          <h3 className={css.stepTitle}>{step.title}</h3>
          <p className={css.stepCount}>Step {stepIndex + 1} of {steps.length}</p>
          <p className={classes(css.stepBody, dimmed && css.dimmedText)}>{step.body}</p>
          <div className={css.stepActions}>
            <Button type="button" variant="outline" className={css.stepButton} disabled={stepIndex === 0} onClick={() => setStepIndex((i) => i - 1)}>
              Back
            </Button>
            <Button
              type="button"
              className={css.stepButton}
              onClick={() => {
                if (stepIndex === steps.length - 1) {
                  completeNight();
                  return;
                }
                setStepIndex((i) => i + 1);
              }}
            >
              {stepIndex === steps.length - 1 ? "Mark done" : "Next"}
            </Button>
          </div>
        </div>

        <div className={css.side}>
          <div>
            <p className={classes(css.label, dimmed && css.dimmedText)}>Timer length</p>
            <ToggleGroup type="single" disabled={running} value={String(minutes)} onValueChange={(v) => v && updateMinutes(Number(v) as typeof durations[number])} className={css.lengths}>
              {durations.map((duration) => (
                <ToggleGroupItem key={duration} value={String(duration)} className={css.length}>
                  {duration} min
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className={css.clock}>
            <p className={css.remaining}>{formatTime(remaining)}</p>
            <Progress value={progress} aria-label="Sleep timer time passed" className={css.progress} />
            <div className={css.controls}>
              <Button type="button" className={css.start} onClick={() => setRunning((v) => !v)}>
                {running ? <Pause /> : <Play />}
                {running ? "Pause" : "Start"}
              </Button>
              <Button type="button" variant="outline" className={css.reset} onClick={resetTimer} aria-label="Reset timer">
                <Reset />
              </Button>
            </div>
          </div>

          <p className={classes(css.recent, dimmed && css.dimmedText)}>
            Kept on {recentCount} night{recentCount === 1 ? "" : "s"} recently. If you fall asleep before the end, that is all right.
          </p>
        </div>
      </div>
    </Card>
  );
}
