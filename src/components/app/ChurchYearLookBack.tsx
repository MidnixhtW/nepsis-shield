import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { churchDate, type ChurchCalendar } from "@/lib/fastingSeasons";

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
    <Card className="candlelight-card rounded-[2rem] border p-5 sm:p-7" aria-labelledby="church-year-title">
      <p className="text-sm text-muted-foreground">The Indiction, the beginning of the Church year</p>
      <h2 id="church-year-title" className="mt-1 text-3xl">
        Thou blessest the crown of the year with Thy goodness
      </h2>
      <div className="scripture-text mt-4 grid gap-2 text-lg">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <Button type="button" variant="ghost" size="sm" className="mt-2 rounded-full" onClick={hide}>
        Put away
      </Button>
    </Card>
  );
}
