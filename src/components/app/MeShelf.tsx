import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight } from "@/components/icons";
import { tileArt, TilePicture } from "@/components/app/SectionLauncher";
import { pictureFor, type GoldMark } from "@/lib/tilePictures";
import css from "./MeShelf.module.css";

export type ShelfCard = {
  /** Needed when two cards open the same place. */
  key?: string;
  /** The in-app link the card opens. */
  to: string;
  title: string;
  /** One line under the title. */
  line: string;
  /** An icon from public/icons/tiles ("pantocrator"). Without one the card takes the picture kept for its address
      (lib/tilePictures), else a plate with the gold `mark` (a cross unless set). */
  art?: string;
  mark?: GoldMark;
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
  /** Shown as one placeholder card when there are no cards. It links onward (`to`, named by `action`), so an empty
      shelf is never a dead end. */
  empty?: { mark: GoldMark; line: string; to: string; action: string };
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
                  <TilePicture
                    src={card.art ? tileArt(card.art) : pictureFor(card.to)}
                    mark={card.mark ?? "cross"}
                    artClass={css.art}
                    plateClass={css.plate}
                    markClass={css.mark}
                  />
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
            <Link to={empty.to} className={css.cardLink}>
              <span className={css.picture}>
                <TilePicture mark={empty.mark} artClass={css.art} plateClass={css.plate} markClass={css.mark} />
              </span>
              <span className={css.emptyLine}>{empty.line}</span>
              <span className={css.emptyAction}>
                {empty.action}
                <ChevronRight aria-hidden className={css.emptyChevron} />
              </span>
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
