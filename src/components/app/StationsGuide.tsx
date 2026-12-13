import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { STATIONS, STATIONS_CLOSE, STATIONS_RESPONSE, STATIONS_VERSICLE } from "@/content/stations";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { softHaptic } from "@/lib/haptics";
import css from "./StationsGuide.module.css";

const PLACE_KEY = "stations:place";

// The Way of the Cross, one station at a time: the versicle, the station and its Scripture, a short meditation, and
// the Jesus Prayer. The place is kept on the device, so a walk broken off on a Friday resumes where it stopped.
export function StationsGuide() {
  const [index, setIndex] = useState(() => {
    const saved = getStoredItem<number>(PLACE_KEY);
    return typeof saved === "number" && saved >= 0 && saved <= STATIONS.length ? saved : 0;
  });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    setStoredItem(PLACE_KEY, index);
    // Move focus to the new station so screen readers announce it, but not on first open.
    if (moved.current) headingRef.current?.focus();
  }, [index]);

  function go(next: number) {
    moved.current = true;
    softHaptic();
    setIndex(next);
  }

  const done = index >= STATIONS.length;
  const station = STATIONS[Math.min(index, STATIONS.length - 1)];

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <p className={css.noteText}>
          <span className={css.noteName}>A Western devotion.</span> The Way of the Cross is prayed in
          Western Rite Orthodox parishes and by Catholics, often on Fridays and in Lent. Nine stations come from the
          Gospels; five come from holy tradition. Practice varies, so follow your parish.
        </p>
      </Card>

      <Card className={css.card}>
        <Progress
          value={((done ? STATIONS.length : index + 1) / STATIONS.length) * 100}
          aria-label={done ? "Way of the Cross complete" : `Station ${index + 1} of ${STATIONS.length}`}
          className={css.progress}
        />

        {done ? (
          <div className={css.done}>
            <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>
              Glory to Thy Passion, O Lord
            </h2>
            <p className={`scripture-text ${css.doneText}`}>
              Glory to Thy long-suffering, O Lord, glory to Thee. Keep vigil with us until the third day.
            </p>
            <Button type="button" variant="outline" className={css.again} onClick={() => go(0)}>
              Begin again
            </Button>
          </div>
        ) : (
          <div className={css.stepBody}>
            <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>
              {station.title}
            </h2>
            <p className={css.stepMeta}><span className={css.count}>Station {index + 1} of {STATIONS.length}</span> · {station.source}</p>

            <div className={`scripture-text ${css.reading}`}>
              <p>
                <span className={css.versicle}>V.</span> {STATIONS_VERSICLE}
                <br />
                <span className={css.versicle}>R.</span> {STATIONS_RESPONSE}
              </p>
              <p>{station.meditation}</p>
              <p className={css.close}>{STATIONS_CLOSE}</p>
            </div>
          </div>
        )}

        {!done ? (
          <div className={css.nav}>
            <Button type="button" variant="outline" className={css.back} disabled={index === 0} onClick={() => go(index - 1)}>
              Back
            </Button>
            <Button type="button" className={css.next} onClick={() => go(index + 1)}>
              {index === STATIONS.length - 1 ? "Finish" : "Next station"}
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
