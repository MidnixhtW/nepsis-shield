import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { churchDate, type ChurchCalendar } from "@/lib/fastingSeasons";
import { classes } from "@/lib/classes";
import css from "./ChurchYearLookBack.module.css";

const HIDDEN_KEY = "church-year-look-back:hidden";
const SHOWN_DAYS = 7;

// For the first week of the Church New Year (the Indiction, September 1): a short thanksgiving for the year just
// ended. Nothing is counted or scored.
export function ChurchYearLookBack({ today, calendar }: { today: Date; calendar: ChurchCalendar }) {
  const church = churchDate(today, calendar);
  const inFirstWeek = church.getMonth() === 8 && church.getDate() <= SHOWN_DAYS;
  const hiddenFor = getStoredItem<string>(HIDDEN_KEY);
  const [hidden, setHidden] = useState(() => hiddenFor === String(church.getFullYear()));

  if (!inFirstWeek || hidden) return null;

  const lines = [
    "Glory to God for the year He has given.",
    "Thou crownest the year with Thy goodness (Psalm 64:12).",
  ];

  function hide() {
    setStoredItem(HIDDEN_KEY, String(church.getFullYear()));
    setHidden(true);
  }

  return (
    <Card className={css.card} aria-labelledby="church-year-title">
      <p className={css.kicker}>The Indiction, the beginning of the Church year</p>
      <h2 id="church-year-title" className={css.title}>
        Thou blessest the crown of the year with Thy goodness
      </h2>
      <div className={classes("scripture-text", css.lines)}>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <Button type="button" variant="ghost" size="sm" className={css.dismiss} onClick={hide}>
        Put away
      </Button>
    </Card>
  );
}
