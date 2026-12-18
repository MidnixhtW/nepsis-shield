import { useState } from "react";
import { Check } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { classes } from "@/lib/classes";
import { COMMUNION_AFTER, COMMUNION_BEFORE, type CommunionPrayer } from "@/content/communionPrayers";
import { ListenButton } from "@/components/app/ListenButton";
import { isRubricLine, prayedLines, rubricText, useBookPrayers } from "@/lib/churchBooks";
import { CHURCH_BOOKS, type BookPrayer } from "@/content/churchBooks/types";
import css from "./CommunionPrep.module.css";

// Practice differs between parishes, so the checklist defers to the priest throughout.

const checklist = [
  "Go to confession as your priest directs.",
  "Be at peace with others; ask forgiveness where you need to.",
  "Keep the fast your priest has blessed, and the eucharistic fast from midnight or as directed.",
  "The evening before, pray the prayers or canon of preparation your parish uses.",
  "Arrive before the Divine Liturgy begins.",
];

function PrayerSection({ id, title, hint, prayers, book }: { id: string; title: string; hint: string; prayers: CommunionPrayer[]; book: BookPrayer[] }) {
  return (
    <Card className={css.card}>
      <h3 className={css.sectionTitle}>{title}</h3>
      <p className={css.hint}>{hint}</p>
      <Accordion type="multiple" defaultValue={[`${id}-0`]} className={css.prayers}>
        {prayers.map((prayer, index) => (
          <AccordionItem key={prayer.title} value={`${id}-${index}`}>
            <AccordionTrigger className={css.prayerTrigger}>{prayer.title}</AccordionTrigger>
            <AccordionContent>
              <ListenButton name={prayer.title} lines={prayer.lines} />
              <div className={classes("scripture-text", css.prayerText)}>
                {prayer.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
        {/* The longer prayers from a church prayer book follow the app's own, each with its credit. */}
        {book.map((prayer) => (
          <AccordionItem key={prayer.id} value={prayer.id}>
            <AccordionTrigger className={css.prayerTrigger}>{prayer.title}</AccordionTrigger>
            <AccordionContent>
              <ListenButton name={prayer.title} lines={prayedLines(prayer.lines)} />
              <div className={classes("scripture-text", css.prayerText)}>
                {prayer.lines.map((line, index) =>
                  isRubricLine(line) ? (
                    <p key={index} className="rubric">{rubricText(line)}</p>
                  ) : (
                    <p key={index}>{line}</p>
                  ),
                )}
              </div>
              <p className={css.credit}>{CHURCH_BOOKS[prayer.book].credit}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Card>
  );
}

export function CommunionPrep() {
  const [done, setDone] = useState<number[]>([]);
  const book = useBookPrayers(false) ?? [];

  return (
    <div className={css.root}>
      <Card className={css.card}>
        <h2 className={css.title}>Preparing for Holy Communion</h2>
        <p className={css.intro}>
          We do not come because we are worthy, but because Christ calls us to be healed. Practice differs between parishes and jurisdictions, so follow your priest's guidance above anything here.
        </p>
        <ul className={css.checklist}>
          {checklist.map((item, index) => {
            const checked = done.includes(index);
            return (
              <li key={item}>
                <button
                  type="button"
                  aria-pressed={checked}
                  onClick={() => setDone((current) => (checked ? current.filter((value) => value !== index) : [...current, index]))}
                  className={css.step}
                >
                  <span
                    className={classes(css.box, checked && css.boxChecked)}
                  >
                    {checked ? <Check className={css.tick} /> : null}
                  </span>
                  <span className={classes(checked && css.stepDone)}>{item}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <PrayerSection
        id="before"
        title="Before Communion"
        hint="Said quietly as you approach the chalice, or at home beforehand."
        prayers={COMMUNION_BEFORE}
        book={book.filter((prayer) => prayer.section === "communion-before")}
      />
      <PrayerSection
        id="after"
        title="Thanksgiving after Communion"
        hint="Stay for the thanksgiving prayers in church, or read them when you return home."
        prayers={COMMUNION_AFTER}
        book={book.filter((prayer) => prayer.section === "communion-after")}
      />
    </div>
  );
}
