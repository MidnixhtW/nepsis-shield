import { timerDoneHaptic } from "@/lib/haptics";
import { useEffect, useRef, useState } from "react";
import { AlarmClock, Check, Pause, Play, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Progress } from "@/components/ui/progress";

const PRESETS = [1, 3, 5, 10, 15, 20, 30] as const;

export function StillnessTimer() {
  const [minutes, setMinutes] = useState<typeof PRESETS[number]>(3);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(3 * 60); // seconds
  // When the time ran out (a Date.now() mark), so the end stays on screen and the time since keeps counting.
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [since, setSince] = useState(0);
  const startedAt = useRef<number | null>(null);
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

  useEffect(() => {
    if (!running) return;
    startedAt.current = performance.now();
    const startRemaining = remaining;

    const id = window.setInterval(() => {
      const elapsed = Math.floor(
        (performance.now() - (startedAt.current ?? 0)) / 1000,
      );
      const next = Math.max(0, startRemaining - elapsed);
      setRemaining(next);
      if (next === 0) {
        window.clearInterval(id);
        setRunning(false);
        setEndedAt(Date.now());
        timerDoneHaptic();
      }
    }, 250);

    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const pct = Math.round(((duration - remaining) / duration) * 100);

  function fmt(s: number) {
    const m = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, "0");
    return `${m}:${ss}`;
  }

  return (
    <Card className="py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Stillness timer</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A few quiet minutes for prayer or Scripture.
          </p>
        </div>
        <AlarmClock className="h-5 w-5 text-muted-foreground" />
      </div>

      <Separator className="my-4" />

      <div className="grid gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">
            Duration
          </p>
          <ToggleGroup
            type="single"
            value={String(minutes)}
            onValueChange={(v) => {
              if (!v) return;
              setMinutes(Number(v) as typeof PRESETS[number]);
            }}
            disabled={running}
            className="mt-2 flex flex-wrap justify-start gap-2"
          >
            {PRESETS.map((m) => (
              <ToggleGroupItem
                key={m}
                value={String(m)}
                className="h-9 rounded-lg border border-border/60 px-3 data-[state=on]:border-foreground data-[state=on]:bg-hover"
              >
                {m} min
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
          {endedAt !== null ? (
            // The end, in place: the words, the bell already rung, and the time since the end still counting.
            <div role="status">
              <p className="font-display text-xl leading-snug">Time is up. Glory to God for all things.</p>
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                {fmt(duration)} kept, and {fmt(since)} since.
              </p>
              <Button type="button" className="mt-3 h-16 w-full text-base" onClick={finish}>
                <Check className="mr-2 h-5 w-5" /> Done
              </Button>
            </div>
          ) : (
            <>
              <p className="text-2xl font-semibold tabular-nums">{fmt(remaining)}</p>
              <Progress value={pct} aria-label="Stillness time passed" className="mt-3 h-2.5 rounded-full" />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={running ? "secondary" : "default"}
                  className="h-16 min-w-[8rem] flex-1 text-base"
                  onClick={() => setRunning((r) => !r)}
                >
                  {running ? (
                    <Pause className="mr-2 h-5 w-5" />
                  ) : (
                    <Play className="mr-2 h-5 w-5" />
                  )}
                  {running ? "Pause" : "Start"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-14 border-border/60"
                  onClick={() => {
                    setRunning(false);
                    setRemaining(minutes * 60);
                  }}
                >
                  <RotateCcw className="mr-2 h-4 w-4" /> Reset
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
