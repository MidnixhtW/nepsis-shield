import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight } from "@/components/icons";
import { tileArt } from "@/components/app/SectionLauncher";
import css from "./MeShelf.module.css";

export type ShelfCard = {
  /** Needed when two cards open the same place. */
  key?: string;
  /** The in-app link the card opens. */
  to: string;
  title: string;
  /** One line under the title. */
  line: string;
  /** An icon from public/icons/tiles ("pantocrator"). Without one the card shows a flat plate with `icon`. */
  art?: string;
  icon?: ReactNode;
  /** A control laid over the picture's corner, such as the favorite star. Kept outside the link. */
  corner?: ReactNode;
};

// One shelf on Me: its heading opens the full list, and under it a row of cards that scrolls sideways on a phone and
// wraps into a grid on a wide screen. Each card is a link, so Tab walks along the row and the browser scrolls it.
export function MeShelf({
  id,
  title,
  to,
  cards,
  empty,
}: {
  id: string;
  title: string;
  /** The full view this shelf comes from. */
  to: string;
  cards: ShelfCard[];
  /** Shown as one placeholder card when there are no cards. */
  empty?: { icon: ReactNode; line: string };
}) {
  return (
    <section aria-labelledby={id} className={css.shelf}>
      <h2 id={id} className={css.heading}>
        <Link to={to} className={css.headingLink}>
          {title}
          <ChevronRight aria-hidden className={css.chevron} />
        </Link>
      </h2>
      {cards.length ? (
        <ul className={css.row}>
          {cards.map((card) => (
            <li key={card.key ?? card.to} className={css.card}>
              <Link to={card.to} className={css.cardLink}>
                <span className={css.picture}>
                  {card.art ? (
                    <img src={tileArt(card.art)} alt="" loading="lazy" decoding="async" className={css.art} />
                  ) : (
                    <span className={css.plate}>{card.icon}</span>
                  )}
                </span>
                <span className={css.cardTitle}>{card.title}</span>
                <span className={css.cardLine}>{card.line}</span>
              </Link>
              {card.corner ? <span className={css.corner}>{card.corner}</span> : null}
            </li>
          ))}
        </ul>
      ) : empty ? (
        <div className={css.row}>
          <div className={css.card}>
            <span className={css.picture}>
              <span className={css.plate}>{empty.icon}</span>
            </span>
            <p className={css.emptyLine}>{empty.line}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
