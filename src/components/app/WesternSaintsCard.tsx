import { ExternalLink } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MONTH_NAMES, WESTERN_SAINTS, type WesternSaint } from "@/content/westernSaints";
import { setPatronSaint } from "@/lib/patronSaint";
import { ocaSaintSearchUrl } from "@/lib/patronSaints";
import { toast } from "sonner";
import css from "./WesternSaintsCard.module.css";

function choose(saint: WesternSaint) {
  setPatronSaint({ name: saint.name.replace(/^Saint /, "St. ").replace(/,.*$/, ""), month: saint.month, day: saint.day });
  toast.success(`${saint.name} saved as your patron saint.`);
}

// Saints page: the Western saints of the undivided Church, in feast order, with name days.
export function WesternSaintsCard() {
  return (
    <Card id="west" className={css.card}>
      <details>
        <summary className={css.summary}>
          <h2 className={css.title}>Saints of the West</h2>
          <p className={css.lead}>
            Orthodox saints of Britain, Ireland, Gaul and Rome from before 1054, honoured East and West. Dear to Western Rite parishes, and to anyone with one of their names.
          </p>
        </summary>
        <ul className={css.list}>
          {WESTERN_SAINTS.map((saint) => (
            <li key={saint.name} className={css.saint}>
              <h3 className={css.name}>{saint.name}</h3>
              <p className={css.meta}>
                {MONTH_NAMES[saint.month - 1]} {saint.day}, {saint.region}
              </p>
              <p className={css.line}>{saint.line}</p>
              <div className={css.actions}>
                <Button type="button" variant="outline" size="sm" className={css.patronButton} onClick={() => choose(saint)} aria-label={`Make ${saint.name} my patron saint`}>
                  My patron
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <a href={ocaSaintSearchUrl(saint.search)} target="_blank" rel="noopener noreferrer">
                    Read life <ExternalLink /><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </details>
    </Card>
  );
}
