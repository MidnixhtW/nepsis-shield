import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Check } from "@/components/icons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BACKGROUNDS, GLOSSARY, JOURNEY_STAGES } from "@/content/becomingOrthodox";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { classes } from "@/lib/classes";
import css from "./BecomingOrthodox.module.css";

// Steps that point to another page in the app ("Learn > Find a parish") get a link under the list, since a step is
// itself a checkbox and cannot hold a link.
const STEP_LINKS: Array<{ mention: string; label: string; to: string }> = [
  { mention: "Learn > Find a parish", label: "Find a parish", to: "/learn?tab=parish" },
  { mention: "Learn > Divine Liturgy", label: "Divine Liturgy", to: "/learn?tab=liturgy" },
];
import { useCopied } from "@/hooks/useCopied";
import { toast } from "sonner";

const KEY = "journey:becoming-orthodox:v1";

type JourneyStore = { stage: string; done: string[] };

function load(): JourneyStore {
  const saved = getStoredItem<Partial<JourneyStore>>(KEY);
  const stage = JOURNEY_STAGES.some((item) => item.id === saved?.stage) ? saved!.stage! : JOURNEY_STAGES[0].id;
  return { stage, done: Array.isArray(saved?.done) ? saved!.done! : [] };
}

// Learn > Your next step > Becoming Orthodox: where you are on the road into the Church, what to expect, and what
// to do next. Private to this device. Every step points back to the parish priest.
export function BecomingOrthodox() {
  // "?stage=visit" (from Today on a Saturday, or Find a parish) opens that step to read. The person's own place on the
  // road is saved only when they pick a step or tick one off.
  const [params] = useSearchParams();
  const asked = JOURNEY_STAGES.find((item) => item.id === params.get("stage"))?.id;
  const [store, setStore] = useState<JourneyStore>(() => {
    const saved = load();
    return asked ? { ...saved, stage: asked } : saved;
  });
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (asked) stageRef.current?.scrollIntoView({ block: "start" });
  }, [asked]);
  const index = JOURNEY_STAGES.findIndex((item) => item.id === store.stage);
  const stage = JOURNEY_STAGES[index];
  const [copied, markCopied] = useCopied();

  function save(next: JourneyStore) {
    setStore(next);
    setStoredItem(KEY, next);
  }

  function toggleStep(step: string) {
    const id = `${stage.id}:${step}`;
    save({ ...store, done: store.done.includes(id) ? store.done.filter((item) => item !== id) : [...store.done, id] });
  }

  async function shareWithSponsor() {
    const doneHere = stage.steps.filter((step) => store.done.includes(`${stage.id}:${step}`));
    const text = [
      `I'm on my way into the Orthodox Church. Where I am now: ${stage.title} (${stage.short}).`,
      doneHere.length ? `Done so far: ${doneHere.join("; ")}.` : "",
      "Please keep me in your prayers.",
    ].filter(Boolean).join("\n");
    try {
      if (navigator.share) await navigator.share({ title: "Becoming Orthodox", text });
      else {
        await navigator.clipboard.writeText(text);
        markCopied();
      }
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") toast.error("Couldn't open sharing on this device.");
    }
  }

  return (
    <div className={css.root}>
      <Card className={css.card}>
        <h2 className={css.sectionTitle}>Where you are on the way</h2>
        <p className={css.intro}>
          Pick the step you are on. Parishes do things a little differently, so where your priest says something different, follow your priest. What you mark here stays on this device.
        </p>
        <ol className={css.stages} aria-label="Steps into the Church">
          {JOURNEY_STAGES.map((item, itemIndex) => {
            const active = item.id === stage.id;
            const past = itemIndex < index;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => save({ ...store, stage: item.id })}
                  className={classes(css.stage, active && css.stageActive)}
                >
                  <span className={classes(css.stageNumber, (active || past) && css.stageNumberReached)}>
                    {past ? <Check aria-hidden className={css.tick} /> : itemIndex + 1}
                  </span>
                  <span className={css.stageTitle}>{item.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </Card>

      <Card ref={stageRef} className={css.card}>
        <h3 className={css.stageHeading}>{stage.title}</h3>
        <p className={css.stageMeta}>Step {index + 1} of {JOURNEY_STAGES.length}, {stage.short}</p>
        <p className={css.about}>{stage.about}</p>

        <h4 className={css.subhead}>What to expect</h4>
        <ul className={css.expect}>
          {stage.expect.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <h4 className={css.subhead}>Next steps</h4>
        <ul className={css.steps}>
          {stage.steps.map((step) => {
            const checked = store.done.includes(`${stage.id}:${step}`);
            return (
              <li key={step}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleStep(step)}
                  className={css.step}
                >
                  <span className={classes(css.box, checked && css.boxChecked)}>
                    {checked ? <Check aria-hidden className={css.tick} /> : null}
                  </span>
                  <span className={classes(checked && css.stepDone)}>{step}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {(() => {
          const links = STEP_LINKS.filter((link) => stage.steps.some((step) => step.includes(link.mention)));
          return links.length ? (
            <p className={css.stepLinks}>
              {links.map((link) => (
                <Link key={link.to} to={link.to} className={css.stepLink}>
                  Open {link.label}
                </Link>
              ))}
            </p>
          ) : null;
        })()}

        <div className={css.actions}>
          {index < JOURNEY_STAGES.length - 1 ? (
            <Button type="button" onClick={() => save({ ...store, stage: JOURNEY_STAGES[index + 1].id })}>
              I'm ready for: {JOURNEY_STAGES[index + 1].title}
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={() => void shareWithSponsor()}>
            {copied ? "Copied" : "Share with my sponsor"}
          </Button>
        </div>
      </Card>

      <Card>
        <Accordion type="multiple">
          <AccordionItem value="from">
            <AccordionTrigger className={css.groupTrigger}>Where you're coming from</AccordionTrigger>
            <AccordionContent>
              <Accordion type="single" collapsible>
                {BACKGROUNDS.map((background) => (
                  <AccordionItem key={background.id} value={background.id} className={css.background}>
                    <AccordionTrigger className={css.backgroundTrigger}>{background.label}</AccordionTrigger>
                    <AccordionContent>
                      <ul className={css.notes}>
                        {background.notes.map((note) => (
                          <li key={note}>{note}</li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="words" className={css.lastGroup}>
            <AccordionTrigger className={css.groupTrigger}>Words you'll hear</AccordionTrigger>
            <AccordionContent>
              <dl className={css.glossary}>
                {GLOSSARY.map(([term, meaning]) => (
                  <div key={term}>
                    <dt className={css.term}>{term}</dt>
                    <dd className={css.meaning}>{meaning}</dd>
                  </div>
                ))}
              </dl>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>
    </div>
  );
}
