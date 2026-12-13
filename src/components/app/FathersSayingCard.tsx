import { SAYINGS_SOURCE, sayingForDay } from "@/content/fathersSayings";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { classes } from "@/lib/classes";
import css from "./FathersSayingCard.module.css";

// One saying of the Desert Fathers each day on Today.
export function FathersSayingCard({ today }: { today: Date }) {
  const saying = sayingForDay(today);
  return (
    <section className={css.section} role="region" aria-label="A word from the Fathers">
      <h2 className={css.title}>A word from the Fathers</h2>
      <figure className={css.figure}>
        <blockquote className={classes("scripture-text", css.saying)}>{saying.text}</blockquote>
        <figcaption className={css.who}>{saying.who}</figcaption>
      </figure>
      <div className={css.footer}>
        <p className={css.source}>{SAYINGS_SOURCE}</p>
        <ShareCardButton card={{ context: "A word from the Fathers", text: saying.text, attribution: saying.who }} fileName="word-from-the-fathers.png" />
      </div>
    </section>
  );
}
