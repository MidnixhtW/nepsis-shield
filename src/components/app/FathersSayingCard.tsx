import { SAYINGS_SOURCE, sayingForDay } from "@/content/fathersSayings";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { classes } from "@/lib/classes";
import css from "./FathersSayingCard.module.css";

// One saying of the Desert Fathers each day on Today, set large in the reading face like a page of the Paterikon,
// between two gold scroll dividers: the father's name in small gold capitals, the saying centred, then its source and
// Share.
export function FathersSayingCard({ today }: { today: Date }) {
  const saying = sayingForDay(today);
  return (
    <section className={css.section} role="region" aria-label="A word from the Fathers">
      <img src="/art/ornaments/divider-fleur.webp" alt="" width={586} height={148} decoding="async" loading="lazy" className={css.divider} />
      <figure className={css.figure}>
        <figcaption className={css.who}>{saying.who}</figcaption>
        <blockquote className={classes("scripture-text", css.saying)}>{saying.text}</blockquote>
      </figure>
      <img src="/art/ornaments/divider-cross.webp" alt="" width={625} height={159} decoding="async" loading="lazy" className={css.divider} />
      <div className={css.footer}>
        <ShareCardButton card={{ context: "A word from the Fathers", text: saying.text, attribution: saying.who }} fileName="word-from-the-fathers.png" />
        <p className={css.source}>{SAYINGS_SOURCE}</p>
      </div>
    </section>
  );
}
