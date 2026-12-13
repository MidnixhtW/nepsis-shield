import { useState } from "react";
import { Check } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { classes } from "@/lib/classes";
import css from "./CommunionPrep.module.css";

// Practice differs between parishes, so the checklist defers to the priest throughout.

const checklist = [
  "Go to confession as your priest directs.",
  "Be at peace with others; ask forgiveness where you need to.",
  "Keep the fast your priest has blessed, and the eucharistic fast from midnight or as directed.",
  "The evening before, pray the prayers or canon of preparation your parish uses.",
  "Arrive before the Divine Liturgy begins.",
];

const before: Array<{ title: string; lines: string[] }> = [
  {
    title: "I believe, O Lord, and I confess",
    lines: [
      "I believe, O Lord, and I confess that Thou art truly the Christ, the Son of the living God, Who didst come into the world to save sinners, of whom I am first.",
      "And I believe that this is truly Thine own most pure Body, and that this is truly Thine own precious Blood. Therefore I pray Thee: have mercy upon me and forgive my transgressions, voluntary and involuntary, in word and in deed, in knowledge and in ignorance; and make me worthy to partake without condemnation of Thy most pure Mysteries, for the remission of sins and unto life everlasting. Amen.",
    ],
  },
  {
    title: "Of Thy Mystical Supper",
    lines: [
      "Of Thy Mystical Supper, O Son of God, accept me today as a communicant; for I will not speak of Thy Mystery to Thine enemies, neither like Judas will I give Thee a kiss; but like the thief will I confess Thee: Remember me, O Lord, in Thy Kingdom.",
    ],
  },
  {
    title: "Not unto judgment",
    lines: [
      "Not unto judgment nor unto condemnation be my partaking of Thy holy Mysteries, O Lord, but unto the healing of soul and body. Amen.",
    ],
  },
];

const after: Array<{ title: string; lines: string[] }> = [
  {
    title: "Glory to Thee, O God",
    lines: ["Glory to Thee, O God. Glory to Thee, O God. Glory to Thee, O God."],
  },
  {
    title: "Prayer of thanksgiving",
    lines: [
      "I thank Thee, O Lord my God, that Thou hast not rejected me, a sinner, but hast made me worthy to be a partaker of Thy holy Mysteries. I thank Thee that Thou hast permitted me, unworthy as I am, to commune of Thy most pure and heavenly Gifts.",
      "O Master, Lover of mankind, Who for our sake didst die and didst rise again, and gavest us these awesome and life-creating Mysteries for the good and sanctification of our souls and bodies: let them be for the healing of soul and body, the illumining of the eyes of my heart, a faith unashamed, a love unfeigned, and the attaining of Thy Kingdom. Amen.",
    ],
  },
  {
    title: "The Song of Simeon",
    lines: [
      "Lord, now lettest thou thy servant depart in peace, according to thy word: for mine eyes have seen thy salvation, which thou hast prepared before the face of all people; a light to lighten the Gentiles, and the glory of thy people Israel. (Luke 2:29-32)",
    ],
  },
];

function PrayerSection({ id, title, hint, prayers }: { id: string; title: string; hint: string; prayers: typeof before }) {
  return (
    <Card className={css.card}>
      <h3 className={css.sectionTitle}>{title}</h3>
      <p className={css.hint}>{hint}</p>
      <Accordion type="multiple" defaultValue={[`${id}-0`]} className={css.prayers}>
        {prayers.map((prayer, index) => (
          <AccordionItem key={prayer.title} value={`${id}-${index}`}>
            <AccordionTrigger className={css.prayerTrigger}>{prayer.title}</AccordionTrigger>
            <AccordionContent>
              <div className={classes("scripture-text", css.prayerText)}>
                {prayer.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Card>
  );
}

export function CommunionPrep() {
  const [done, setDone] = useState<number[]>([]);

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
        prayers={before}
      />
      <PrayerSection
        id="after"
        title="Thanksgiving after Communion"
        hint="Stay for the thanksgiving prayers in church, or read them when you return home."
        prayers={after}
      />
    </div>
  );
}
