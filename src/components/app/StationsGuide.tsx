import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ListenButton } from "@/components/app/ListenButton";
import { ServiceBlockView } from "@/components/app/ServicesLibrary";
import { CHURCH_BOOKS } from "@/content/churchBooks/types";
import type { ServiceBlock } from "@/content/services/types";
import { serviceNarration } from "@/content/services/narration";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import css from "./StationsGuide.module.css";

const PLACE_KEY = "stations:place";
const STATION_TITLE = /^[IVX]+\.\s/;

type Step = { title: string; blocks: ServiceBlock[]; station?: number };

/** The devotion in steps, one per printed heading: the opening at the altar, the fourteen stations, the close, the Stabat Mater. */
function toSteps(blocks: ServiceBlock[]): Step[] {
  const steps: Step[] = [];
  let station = 0;
  for (const block of blocks) {
    if (block.kind === "heading") {
      const isStation = STATION_TITLE.test(block.text);
      if (isStation) station += 1;
      steps.push({ title: block.text, blocks: [], ...(isStation ? { station } : {}) });
    } else steps.at(-1)?.blocks.push(block);
  }
  return steps;
}

// The Way of the Cross from the Saint Andrew Service Book, one part at a time. The text loads when the screen opens.
// The place is kept on the device, so a walk broken off on a Friday resumes where it stopped.
export function StationsGuide() {
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(() => {
    const saved = getStoredItem<number>(PLACE_KEY);
    return typeof saved === "number" && saved >= 0 ? saved : 0;
  });
  const [reader] = useReader();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    let current = true;
    import("@/content/churchBooks/standrewStations").then(
      ({ STANDREW_STATIONS }) => current && setSteps(toSteps(STANDREW_STATIONS.text.blocks)),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    setStoredItem(PLACE_KEY, index);
    // Move focus to the new part so screen readers announce it, but not on first open.
    if (moved.current) headingRef.current?.focus();
  }, [index]);

  const total = steps?.length ?? 0;
  const done = !!steps && index >= total;
  const step = steps ? steps[Math.min(index, total - 1)] : null;
  const stationCount = steps?.filter((item) => item.station).length ?? 0;
  const narration = useMemo(
    () => (step ? serviceNarration([{ kind: "heading", text: step.title }, ...step.blocks]).map((lines) => ({ text: spokenText(lines), audio: clipUrl(reader, lines) })) : []),
    [step, reader],
  );

  function go(next: number) {
    moved.current = true;
    setIndex(next);
  }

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
        {failed ? (
          <p className={css.status}>The Stations did not open. They need a signal the first time.</p>
        ) : !steps || !step ? (
          <p className={css.status} role="status">Opening the Stations of the Cross…</p>
        ) : (
          <>
            <Progress
              value={((done ? total : index + 1) / total) * 100}
              aria-label={done ? "Way of the Cross complete" : step.station ? `Station ${step.station} of ${stationCount}` : step.title}
              className={css.progress}
            />

            {done ? (
              <div className={css.done}>
                <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>
                  The Way of the Cross is complete
                </h2>
                <Button type="button" variant="outline" className={css.again} onClick={() => go(0)}>
                  Begin again
                </Button>
              </div>
            ) : (
              <div className={css.stepBody}>
                <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>
                  {step.title}
                </h2>
                {step.station ? (
                  <p className={css.stepMeta}><span className={css.count}>Station {step.station} of {stationCount}</span></p>
                ) : null}
                <ListenButton name={step.title} parts={narration} />
                <div className={css.reading}>
                  {step.blocks.map((block, blockIndex) => (
                    <ServiceBlockView key={blockIndex} block={block} index={blockIndex} />
                  ))}
                </div>
              </div>
            )}

            {!done ? (
              <div className={css.nav}>
                <Button type="button" variant="outline" className={css.back} disabled={index === 0} onClick={() => go(index - 1)}>
                  Back
                </Button>
                <Button type="button" className={css.next} onClick={() => go(index + 1)}>
                  {index === total - 1 ? "Finish" : "Next"}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </Card>
      <p className={css.source}>Text: {CHURCH_BOOKS["st-andrew-1996"].credit}</p>
    </div>
  );
}
