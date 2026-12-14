import { useEffect, useMemo, useRef, useState } from "react";
import { Stop, Volume } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { WESTERN_COMPLINE, type ComplineStep } from "@/content/westernCompline";
import { WESTERN_EVENING, WESTERN_MORNING } from "@/content/westernOffice";
import { softHaptic } from "@/lib/haptics";
import { classes } from "@/lib/classes";
import css from "./WesternCompline.module.css";
import { westernOfficeNarration } from "@/content/westernOffice";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { canPlayItems, startNarration, stopReadAloud, useReadAloud } from "@/lib/readAloud";

// The Western offices for Western Rite users, one part per screen: morning prayer, evening prayer and Compline. The
// Byzantine prayers stay in Daily prayers; these are their Western counterparts.
type OfficeProps = { steps: ComplineStep[]; intro: string; endTitle: string; endLine: string; label: string };

export function WesternCompline() {
  return (
    <WesternOffice
      steps={WESTERN_COMPLINE}
      label="Compline"
      intro="The prayer before sleep, after the Benedictine office kept in Western Rite parishes. About eight minutes."
      endTitle="Rest in peace"
      endLine="I will both lay me down in peace, and sleep: for thou, Lord, only makest me dwell in safety."
    />
  );
}

export function WesternMorningPrayer() {
  return (
    <WesternOffice
      steps={WESTERN_MORNING}
      label="Morning prayer"
      intro="Morning prayer after the Western office kept in Western Rite parishes. About six minutes."
      endTitle="Go in peace"
      endLine="This is the day which the Lord hath made; we will rejoice and be glad in it."
    />
  );
}

export function WesternEveningPrayer() {
  return (
    <WesternOffice
      steps={WESTERN_EVENING}
      label="Evening prayer"
      intro="Evening prayer after the Western office kept in Western Rite parishes. About seven minutes."
      endTitle="Go in peace"
      endLine="Let my prayer be set forth before thee as incense; and the lifting up of my hands as the evening sacrifice."
    />
  );
}

function WesternOffice({ steps, intro, endTitle, endLine, label }: OfficeProps) {
  // Read aloud part by part in the chosen voice, from the recordings when they exist and the phone's voice otherwise.
  const [reader] = useReader();
  const reading = useReadAloud();
  const narration = useMemo(
    () => westernOfficeNarration(steps).map((lines) => ({ text: spokenText(lines), audio: clipUrl(reader, lines) })),
    [reader, steps],
  );
  const [step, setStep] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);

  function go(next: number) {
    moved.current = true;
    if (next >= steps.length) softHaptic();
    setStep(next);
  }

  const done = step >= steps.length;
  const part = steps[Math.min(step, steps.length - 1)];

  return (
    <div className={css.page}>
      <div className={css.header}>
        <p className={css.intro}>{intro}</p>
        {canPlayItems(narration) ? (
          reading.title === label ? (
            <Button type="button" variant="outline" size="sm" onClick={stopReadAloud}>
              <Stop /> Stop
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={() => startNarration(label, narration)}>
              <Volume /> Read it to me
            </Button>
          )
        ) : null}
      </div>


      <Card className={css.card}>
        <Progress value={((done ? steps.length : step + 1) / steps.length) * 100} aria-label={done ? `${label} complete` : `Part ${step + 1} of ${steps.length}`} className={css.progress} />
        {done ? (
          <div className={css.done}>
            <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>{endTitle}</h2>
            <p className={`scripture-text ${css.doneText}`}>
              {endLine}
            </p>
            <Button type="button" variant="outline" className={css.again} onClick={() => go(0)}>
              Begin again
            </Button>
          </div>
        ) : (
          <div className={css.stepBody}>
            <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>{part.title}</h2>
            <p className={classes(css.stepMeta, css.count)}>Part {step + 1} of {steps.length}</p>
            <div className={`scripture-text ${css.reading}`}>
              {part.lines.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </div>
        )}
        {!done ? (
          <div className={css.nav}>
            <Button type="button" variant="outline" className={css.back} disabled={step === 0} onClick={() => go(step - 1)}>
              Back
            </Button>
            <Button type="button" className={css.next} onClick={() => go(step + 1)}>
              {step === steps.length - 1 ? "Finish" : "Next"}
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
