import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { toast } from "sonner";
import css from "./PersonalizedPath.module.css";

const STORE_KEY = "personalized-path:v1";

type Need = "peace" | "discipline" | "scripture" | "temptation" | "sleep" | "learn";
type TimeChoice = "2" | "5" | "10" | "20";

type PathPrefs = {
  need: Need;
  time: TimeChoice;
  savedAt: number;
};

const needs: Array<{ id: Need; label: string; line: string }> = [
  { id: "peace", label: "Peace", line: "Calm, prayer, and steadiness." },
  { id: "discipline", label: "Discipline", line: "A small daily rule." },
  { id: "scripture", label: "Scripture", line: "Read and reflect." },
  { id: "temptation", label: "Temptation", line: "Interrupt the spiral." },
  { id: "sleep", label: "Sleep", line: "Close the day with prayer." },
  { id: "learn", label: "Learn", line: "Understand the faith." },
];

const timeChoices: Array<{ id: TimeChoice; label: string }> = [
  { id: "2", label: "2 min" },
  { id: "5", label: "5 min" },
  { id: "10", label: "10 min" },
  { id: "20", label: "20 min" },
];

const routes: Record<Need, Array<{ label: string; line: string; to: string }>> = {
  peace: [
    { label: "Jesus Prayer", line: "Begin slowly, with attention to the words.", to: "/pray?tab=counter" },
    { label: "Sleep Mode", line: "Use at night when your mind will not settle.", to: "/pray?tab=sleep" },
    { label: "Journal", line: "Write one sentence and let it rest.", to: "/pray?tab=journal" },
  ],
  discipline: [
    { label: "Daily Prayer", line: "The simplest repeatable rule.", to: "/pray?tab=daily" },
    { label: "Guided paths", line: "Choose a 7 or 14 day path.", to: "/learn?tab=challenges" },
    { label: "Reading Plans", line: "Add Scripture without overload.", to: "/read?read=plans" },
  ],
  scripture: [
    { label: "Daily Readings", line: "Start with what the Church gives today.", to: "/read?read=daily" },
    { label: "Bible", line: "Browse a passage directly.", to: "/read?read=bible" },
    { label: "Journal", line: "Save one phrase to carry.", to: "/pray?tab=journal" },
  ],
  temptation: [
    { label: "Jesus Prayer", line: "A fast interruption for the moment.", to: "/pray?tab=counter" },
    { label: "Prep", line: "Prepare for confession.", to: "/pray?tab=prep" },
    { label: "Watchfulness path", line: "Train attention over time.", to: "/learn?tab=challenges" },
  ],
  sleep: [
    { label: "Sleep Mode", line: "Night prayer, dim screen, timer.", to: "/pray?tab=sleep" },
    { label: "Evening Prayer", line: "Use the daily prayer flow at night.", to: "/pray?tab=daily" },
    { label: "Stillness", line: "A quiet timer if sleep is delayed.", to: "/pray?tab=counter" },
  ],
  learn: [
    { label: "Start Guide", line: "The simplest overview.", to: "/learn?tab=welcome" },
    { label: "Q&A", line: "Search practical questions.", to: "/learn?tab=qa" },
    { label: "Liturgy Help", line: "Understand worship step by step.", to: "/learn?tab=liturgy" },
  ],
};

function readPrefs(): PathPrefs {
  return getStoredItem<PathPrefs>(STORE_KEY) ?? { need: "peace", time: "5", savedAt: Date.now() };
}

export function PersonalizedPath() {
  const [prefs, setPrefs] = useState(readPrefs);

  const recommendations = useMemo(() => routes[prefs.need], [prefs.need]);
  const minutes = Number(prefs.time);
  const main = recommendations[0];

  function update(next: Partial<PathPrefs>) {
    const updated = { ...prefs, ...next, savedAt: Date.now() };
    setPrefs(updated);
    setStoredItem(STORE_KEY, updated);
  }

  function save() {
    setStoredItem(STORE_KEY, prefs);
    toast.success("Path saved.");
  }

  return (
    <div className={css.page}>
      <p className={css.intro}>
        Choose what you need most and how much time you have. The path changes to match.
      </p>

      <div className={css.layout}>
        <Card className={css.card}>
          <p className={css.label}>What you need most</p>
          <div className={css.needs}>
            {needs.map((need) => {
              const active = prefs.need === need.id;
              return (
                <button
                  key={need.id}
                  type="button"
                  aria-pressed={active}
                  className={css.need}
                  data-active={active || undefined}
                  onClick={() => update({ need: need.id })}
                >
                  <span className={css.needLabel}>
                    {need.label}
                  </span>
                  <span className={css.needLine}>{need.line}</span>
                </button>
              );
            })}
          </div>

          <Separator className={css.separator} />

          <p className={css.label}>Time you have each day</p>
          <ToggleGroup type="single" value={prefs.time} onValueChange={(v) => v && update({ time: v as TimeChoice })} className={css.times}>
            {timeChoices.map((choice) => (
              <ToggleGroupItem key={choice.id} value={choice.id} className={css.time}>
                {choice.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Card>

        <Card className={css.card}>
          <h3 className={css.pathTitle}>Your {minutes}-minute path</h3>
          <p className={css.pathIntro}>
            Start with {main.label.toLowerCase()}. Keep it small enough to do every day.
          </p>

          <div className={css.steps}>
            {recommendations.map((item, index) => {
              return (
                <Button key={item.to} asChild variant={index === 0 ? "default" : "outline"} className={css.step}>
                  <Link to={item.to}>
                    <span className={css.stepText}>
                      <span className={css.stepLabel}>{item.label}</span>
                      <span className={css.stepLine}>{item.line}</span>
                    </span>
                  </Link>
                </Button>
              );
            })}
          </div>

          <Button type="button" variant="secondary" className={css.save} onClick={save}>
            Save this path
          </Button>
        </Card>
      </div>
    </div>
  );
}
