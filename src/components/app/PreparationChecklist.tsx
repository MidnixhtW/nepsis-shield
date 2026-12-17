import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ExternalLink } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { getStoredItem, setStoredItem, removeStoredItem } from "@/lib/deviceStorage";
import { toastUndo } from "@/lib/undoToast";
import css from "./PreparationChecklist.module.css";

type PrepProgress = Record<string, boolean>;

function storageKey(weekKey: string) {
  return `prep_checklist:${weekKey}`;
}

const TTL_MS = 1000 * 60 * 60 * 24 * 14; // keep 2 weeks

const ITEMS: Array<{ id: string; label: string }> = [
  { id: "prayer", label: "Daily prayer, short and attentive" },
  { id: "fasting", label: "Fasting as you are able, without comparing" },
  { id: "mercy", label: "One act of mercy: time, attention or money" },
  { id: "forgiveness", label: "Forgive and make peace where you can" },
  { id: "confession", label: "Confession, as your priest advises" },
];

export function PreparationChecklist() {
  // Track by week (Mon–Sun or Sun–Sat); here we use ISO week for simplicity.
  const weekKey = useMemo(() => {
    const d = new Date();
    // ISO week year-week number (yyyy-Www)
    const year = format(d, "yyyy");
    const week = format(d, "II");
    return `${year}-W${week}`;
  }, []);

  const [progress, setProgress] = useState<PrepProgress>({});

  useEffect(() => {
    const saved = getStoredItem<PrepProgress>(storageKey(weekKey));
    if (saved) setProgress(saved);
  }, [weekKey]);

  useEffect(() => {
    setStoredItem(storageKey(weekKey), progress, { ttlMs: TTL_MS });
  }, [progress, weekKey]);

  return (
    <Card className={css.card}>
      <div className={css.header}>
        <div>
          <h2 className={css.title}>Preparation for Communion</h2>
          <p className={css.lead}>
            A short weekly examination, kept on this device.
          </p>
        </div>
      </div>

      <Separator className={css.separator} />

      <div className={css.items}>
        {ITEMS.map((i) => (
          <label
            key={i.id}
            className={css.item}
          >
            <span className={css.itemLabel}>{i.label}</span>
            <Checkbox
              checked={!!progress[i.id]}
              onCheckedChange={(v) =>
                setProgress((p) => ({ ...p, [i.id]: Boolean(v) }))
              }
            />
          </label>
        ))}
      </div>

      <div className={css.actions}>
        <Button
          type="button"
          variant="outline"
          className={css.outline}
          onClick={() => {
            const before = progress;
            setProgress({});
            if (Object.values(before).some(Boolean)) toastUndo("This week's ticks were cleared.", () => setProgress(before));
          }}
        >
          Reset this week
        </Button>
        <Button
          type="button"
          variant="ghost"
          className={css.quiet}
          onClick={() => {
            // Clear the screen too, or the next tick would save the old ones again.
            const before = progress;
            removeStoredItem(storageKey(weekKey));
            setProgress({});
            toastUndo("Saved ticks were cleared from this device.", () => setProgress(before));
          }}
        >
          Clear saved data
        </Button>
      </div>

      <div className={css.texts}>
        <div className={css.header}>
          <div>
            <p className={css.textsTitle}>Helpful texts</p>
            <p className={css.lead}>
              Use the Church's words to prepare with attention and humility.
            </p>
          </div>
        </div>
        <div className={css.links}>
          <Button asChild variant="outline" className={css.outline}>
            <a
              href="https://www.oca.org/orthodoxy/prayers/prayers-before-holy-communion"
              target="_blank"
              rel="noopener noreferrer"
            >
              Prayers before Communion <ExternalLink className={css.linkIcon} />
            </a>
          </Button>
          <Button asChild variant="outline" className={css.outline}>
            <a
              href="https://www.oca.org/orthodoxy/prayers/prayers-after-holy-communion"
              target="_blank"
              rel="noopener noreferrer"
            >
              Prayers after Communion <ExternalLink className={css.linkIcon} />
            </a>
          </Button>
        </div>
      </div>
    </Card>
  );
}
