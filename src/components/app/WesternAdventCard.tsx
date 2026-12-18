import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { ADVENT_WEEKS, adventStart, adventWeek } from "@/content/westernAdvent";
import { classes } from "@/lib/classes";
import { ListenButton } from "@/components/app/ListenButton";
import css from "./WesternAdventCard.module.css";

// The Advent wreath, for Western Rite users: shown on Today from the first Sunday of Advent until Christmas Eve, with
// that week's candles lit and the Sunday's collect. A Western custom, labeled as one, alongside the Nativity Fast.
const CANDLE_COLOR = { violet: "#6b3fa0", rose: "#d9779b" } as const;

function Wreath({ lit }: { lit: number }) {
  return (
    <svg viewBox="0 0 200 90" className={css.wreath} role="img" aria-label={`${lit} of 4 Advent candles lit`}>
      <ellipse cx="100" cy="74" rx="92" ry="13" fill="#2f5a34" />
      <ellipse cx="100" cy="72" rx="78" ry="8" fill="#3f7343" />
      {ADVENT_WEEKS.map((week, index) => {
        const x = 34 + index * 44;
        const on = index < lit;
        return (
          <g key={index}>
            <rect x={x - 7} y={30} width={14} height={40} rx={2} fill={CANDLE_COLOR[week.candle]} />
            {on ? (
              <path d={`M${x} 10 C ${x + 7} 20, ${x + 5} 27, ${x} 28 C ${x - 5} 27, ${x - 7} 20, ${x} 10 Z`} fill="#ffc861" />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function WesternAdventCard({ today }: { today: Date }) {
  const week = adventWeek(today);
  if (!week) return null;
  const current = ADVENT_WEEKS[week - 1];
  const sunday = new Date(adventStart(today.getFullYear()).getTime() + (week - 1) * 7 * 86_400_000);

  return (
    <Card className={css.card}>
      <div className={css.header}>
        <Wreath lit={week} />
        <div className={css.heading}>
          <h2 className={css.theme}>{current.theme}</h2>
          <p className={classes(css.meta, css.week)}>Western Advent, week {week} of 4</p>
          <p className={classes(css.meta, css.instruction)}>
            Light {week === 1 ? "the first candle" : `${week} candles`}{current.candle === "rose" ? ", now with the rose candle for Gaudete" : ""} at evening prayer.
          </p>
        </div>
      </div>
      <figure className={css.collect}>
        <figcaption className={css.collectTitle}>Collect for {format(sunday, "MMMM d")}</figcaption>
        <ListenButton name={`Collect for ${format(sunday, "MMMM d")}`} lines={[current.collect]} />
        <p className={`scripture-text ${css.collectText}`}>{current.collect}</p>
      </figure>
      <p className={css.note}>
        A Western custom, kept in Western Rite parishes and by Catholics. The Nativity Fast continues as usual.
      </p>
    </Card>
  );
}
