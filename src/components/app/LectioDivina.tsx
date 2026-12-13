import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { readingText } from "@/lib/orthocal";
import { softHaptic } from "@/lib/haptics";
import css from "./LectioDivina.module.css";

// When no Gospel is saved for today (first use with no signal), pray with Christ's invitation instead.
const FALLBACK = {
  reference: "Matthew 11:28-30",
  text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls. For my yoke is easy, and my burden is light.",
};

const STEPS = [
  { name: "Read", latin: "Lectio", line: "Read the passage slowly, twice. Aloud if you can. Listen for the word or phrase that stops you." },
  { name: "Reflect", latin: "Meditatio", line: "Stay with that word. Say it over quietly. Why this word, today? What is God showing you through it?" },
  { name: "Pray", latin: "Oratio", line: "Answer Him. Thank, confess, or ask, in your own words, about what the word showed you." },
  { name: "Rest", latin: "Contemplatio", line: "Stop speaking. Rest in God's presence for a minute or two. When thoughts come, return to the word." },
];

const REST_SECONDS = 120;

// Lectio Divina, the slow, prayerful reading of Scripture kept by St. Benedict and the monks of the undivided Church,
// on today's Gospel. Four steps, one screen each; the passage stays in view the whole way.
export function LectioDivina() {
  const { query } = useDailyCalendar();
  const gospel = query.data?.readings.gospel;
  const text = readingText(gospel, Infinity) || FALLBACK.text;
  const reference = (gospel && readingText(gospel, Infinity) ? gospel.display : null) ?? FALLBACK.reference;

  const [step, setStep] = useState(0);
  const [left, setLeft] = useState(REST_SECONDS);
  const [resting, setResting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (!resting) return;
    if (left <= 0) {
      setResting(false);
      softHaptic();
      return;
    }
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resting, left]);

  function go(next: number) {
    moved.current = true;
    softHaptic();
    setResting(false);
    setLeft(REST_SECONDS);
    setStep(next);
  }

  const done = step >= STEPS.length;
  const current = STEPS[Math.min(step, STEPS.length - 1)];
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <p className={css.noteText}>
          <span className={css.noteName}>Lectio Divina</span> is the slow, prayerful reading of
          Scripture kept by St. Benedict and the monks of the West since before East and West divided. Here it uses
          today&rsquo;s Gospel. About ten minutes.
        </p>
      </Card>

      <Card className={css.card}>
        <Progress value={((done ? STEPS.length : step + 1) / STEPS.length) * 100} aria-label={done ? "Lectio Divina complete" : `Step ${step + 1} of ${STEPS.length}`} className={css.progress} />

        {done ? (
          <div className={css.done}>
            <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>Carry the word with you</h2>
            <p className={`scripture-text ${css.doneText}`}>
              Take the word or phrase into the day. Return to it when you wait, drive, or stand watch.
            </p>
            <Button type="button" variant="outline" className={css.again} onClick={() => go(0)}>
              Begin again
            </Button>
          </div>
        ) : (
          <div className={css.stepBody}>
            <h2 ref={headingRef} tabIndex={-1} className={css.stepTitle}>{current.name}</h2>
            <p className={css.stepMeta}>
              Step {step + 1} of {STEPS.length}, <span lang="la">{current.latin}</span>
            </p>
            <p className={css.stepLine}>{current.line}</p>

            <figure className={css.passage}>
              <figcaption className={css.reference}>{reference}</figcaption>
              <blockquote className={`scripture-text ${css.passageText}`}>{text}</blockquote>
            </figure>

            {step === 3 ? (
              <div className={css.rest}>
                <Button type="button" variant="outline" onClick={() => setResting((value) => !value)}>
                  {resting ? "Pause" : left === REST_SECONDS ? "Start two minutes of rest" : "Continue resting"}
                </Button>
                <span role="timer" aria-live="off" className={css.clock}>{clock}</span>
              </div>
            ) : null}
          </div>
        )}

        {!done ? (
          <div className={css.nav}>
            <Button type="button" variant="outline" className={css.back} disabled={step === 0} onClick={() => go(step - 1)}>
              Back
            </Button>
            <Button type="button" className={css.next} onClick={() => go(step + 1)}>
              {step === STEPS.length - 1 ? "Finish" : "Next"}
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
