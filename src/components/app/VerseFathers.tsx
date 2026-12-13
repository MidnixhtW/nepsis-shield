import { useId, useState } from "react";
import { hasCommentary, useChapterCommentary } from "@/lib/commentary";
import css from "./VerseFathers.module.css";

// Tap-to-open commentary of the Church Fathers under a Gospel verse, inline, so the place in the chapter is never
// lost (the Catena pattern). Shows nothing for verses or books without commentary.
export function VerseFathers({ book, chapter, verse }: { book?: string; chapter?: number; verse?: number }) {
  const query = useChapterCommentary(book, chapter);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  if (!hasCommentary(book) || verse === undefined) return null;
  const quotes = query.data?.[String(verse)] ?? [];
  if (!quotes.length) return null;

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={css.toggle}
      >
        Fathers ({quotes.length})
        <span className="sr-only"> on {book} {chapter}:{verse}</span>
      </button>
      {open ? (
        <div id={panelId} className={css.panel}>
          {quotes.map((quote, index) => (
            <figure key={index}>
              <figcaption className={css.father}>
                {quote.father}
                <span className={css.source}>, {quote.source}{quote.range ? `, on ${quote.range}` : ""}</span>
              </figcaption>
              <blockquote className={css.quote}>{quote.text}</blockquote>
            </figure>
          ))}
          <p className={css.credit}>
            Public domain translations, gathered by the Historical Christian Faith Commentaries Database. Read them with the Church: one Father is a witness, not the whole Tradition.
          </p>
        </div>
      ) : null}
    </>
  );
}
