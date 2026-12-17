import { timerDoneHaptic } from "@/lib/haptics";
import { primeSound } from "@/lib/ropeSound";
import { useEffect, useState } from "react";
import { Pause, Play } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Progress } from "@/components/ui/progress";
import { useWakeLock } from "@/lib/wakeLock";
import css from "./StillnessTimer.module.css";

const PRESETS = [1, 3, 5, 10, 15, 20, 30] as const;

export function StillnessTimer() {
  const [minutes, setMinutes] = useState<typeof PRESETS[number]>(3);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(3 * 60); // seconds
  // When the time ran out (a Date.now() mark), so the end stays on screen and the time since keeps counting.
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [since, setSince] = useState(0);
  const duration = minutes * 60;

  // A new length starts afresh. Pausing keeps the time left; the length cannot change while the timer runs.
  useEffect(() => {
    setRemaining(minutes * 60);
    setEndedAt(null);
  }, [minutes]);

  useEffect(() => {
    if (endedAt === null) return;
    const tick = () => setSince(Math.floor((Date.now() - endedAt) / 1000));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [endedAt]);

  function finish() {
    setEndedAt(null);
    setSince(0);
    setRemaining(minutes * 60);
  }

  // Timed from a fixed end so a locked or hidden screen cannot stretch the silence. The screen is kept awake while it runs,
  // and the time is worked out again when the page is shown, so the end signal is not lost.
  useWakeLock(running);
  useEffect(() => {
    if (!running) return;
    const endAt = Date.now() + remaining * 1000;
    let ended = false;

    const check = () => {
      const next = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0 && !ended) {
        ended = true;
        window.clearInterval(id);
        setRunning(false);
        setEndedAt(endAt);
        timerDoneHaptic();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState !== "visible") return;
      check();
    };

    const id = window.setInterval(check, 250);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const pct = Math.round(((duration - remaining) / duration) * 100);

  function fmt(s: number) {
    const m = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, "0");
    return `${m}:${ss}`;
  }

  return (
    <Card className={css.card}>
      <h2 className={css.title}>Stillness timer</h2>
      <p className={css.intro}>A few minutes for prayer or Scripture.</p>

      <div className={css.body}>
        <div>
          <p id="stillness-duration" className={css.label}>
            Duration
          </p>
          <ToggleGroup
            type="single"
            aria-labelledby="stillness-duration"
            value={String(minutes)}
            onValueChange={(v) => {
              if (!v) return;
              setMinutes(Number(v) as typeof PRESETS[number]);
            }}
            disabled={running}
            className={css.presets}
          >
            {PRESETS.map((m) => (
              <ToggleGroupItem
                key={m}
                value={String(m)}
                className={css.preset}
              >
                {m} min
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className={css.clock}>
          {endedAt !== null ? (
            // The end, in place: the words, the bell already rung, and the time since the end still counting.
            <div role="status">
              <p className={css.ended}>Time is up. Glory to God for all things.</p>
              <p className={css.kept}>
                {fmt(duration)} kept, and {fmt(since)} since.
              </p>
              <Button type="button" className={css.done} onClick={finish}>
                Done
              </Button>
            </div>
          ) : (
            <>
              <p className={css.remaining}>{fmt(remaining)}</p>
              <Progress value={pct} aria-label="Stillness time passed" className={css.progress} />
              <div className={css.controls}>
                <Button
                  type="button"
                  variant={running ? "secondary" : "default"}
                  className={css.start}
                  onClick={() => {
                    primeSound();
                    setRunning((r) => !r);
                  }}
                >
                  {running ? (
                    <Pause />
                  ) : (
                    <Play />
                  )}
                  {running ? "Pause" : "Start"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className={css.reset}
                  onClick={() => {
                    setRunning(false);
                    setRemaining(minutes * 60);
                  }}
                >
                  Reset
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
