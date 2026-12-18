import { useId } from "react";
import { Link } from "react-router";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "@/components/icons";
import { classes } from "@/lib/classes";
import type { DailyData } from "@/lib/orthocal";
import { verseOfDay } from "@/lib/verseOfDay";
import css from "./VerseOfDayCard.module.css";

// One verse of today's Gospel (or the Epistle on a day without one), set large on a flat plate: a small label, the
// verse word for word, its reference in italic, then Share and the way to the whole reading. With nothing saved for
// today the card is left out.
export function VerseOfDayCard({ data }: { data?: DailyData }) {
  const headingId = useId();
  const verse = verseOfDay(data);
  if (!verse) return null;
  return (
    <section aria-labelledby={headingId} className={css.card}>
      <h2 id={headingId} className={classes("meta-label", css.label)}>Verse of the day</h2>
      <figure className={css.figure}>
        <blockquote className={classes("scripture-text", css.verse)}>{verse.text}</blockquote>
        <figcaption className={css.reference}>{verse.reference}</figcaption>
      </figure>
      <div className={css.actions}>
        <ShareCardButton
          card={{ context: verse.source === "Gospel" ? "Today's Gospel" : "Today's Epistle", text: verse.text, attribution: verse.reference }}
          fileName="verse-of-the-day.png"
          label="Share this verse"
        />
        <Button asChild variant="ghost" size="sm">
          <Link to="/read?read=daily">
            {verse.source === "Gospel" ? "Read the whole Gospel" : "Read the whole Epistle"}
            <ChevronRight aria-hidden className={css.chevron} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
