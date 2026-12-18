import { SAYINGS_SOURCE, sayingForDay } from "@/content/fathersSayings";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { classes } from "@/lib/classes";
import css from "./FathersSayingCard.module.css";

// One saying of the Desert Fathers each day on Today, set large in the reading face like a page of the Paterikon:
// the father's name above it in small type, then the saying, then its source and Share.
export function FathersSayingCard({ today }: { today: Date }) {
  const saying = sayingForDay(today);
  return (
    <section className={css.section} role="region" aria-label="A word from the Fathers">
      <figure className={css.figure}>
        <figcaption className={css.who}>{saying.who}</figcaption>
        <blockquote className={classes("scripture-text", css.saying)}>{saying.text}</blockquote>
      </figure>
      <div className={css.footer}>
        <ShareCardButton card={{ context: "A word from the Fathers", text: saying.text, attribution: saying.who }} fileName="word-from-the-fathers.png" />
        <p className={css.source}>{SAYINGS_SOURCE}</p>
      </div>
    </section>
  );
}
