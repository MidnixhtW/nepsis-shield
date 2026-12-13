import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Card } from "@/components/ui/card";
import { LampButton } from "@/components/app/LampButton";
import { COMMEMORATIONS_CHANGED_EVENT, getCommemorations, type Commemorations } from "@/lib/commemorations";
import { useLitLamps } from "@/lib/vigilLamps";
import { classes } from "@/lib/classes";
import css from "./TodayLamps.module.css";

const SHOWN = 6;

// On Today, the names from the prayer list, each with its lamp. Shown only once the list has names.
export function TodayLamps() {
  const [list, setList] = useState<Commemorations>(getCommemorations);
  const lit = useLitLamps();

  useEffect(() => {
    const refresh = () => setList(getCommemorations());
    window.addEventListener(COMMEMORATIONS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(COMMEMORATIONS_CHANGED_EVENT, refresh);
  }, []);

  const names = [...list.living, ...list.departed];
  if (!names.length) return null;
  const litCount = names.filter((entry) => lit.has(entry.id)).length;

  return (
    <Card className={css.card} aria-labelledby="today-lamps-title">
      <div className={css.header}>
        <h2 id="today-lamps-title" className={css.title}>
          Names to remember
        </h2>
        <p className={css.count}>
          {litCount ? `${litCount} ${litCount === 1 ? "lamp" : "lamps"} lit` : "Light a lamp as you pray"}
        </p>
      </div>
      <ul className={css.names}>
        {names.slice(0, SHOWN).map((entry) => (
          <li key={entry.id} className={css.name}>
            <LampButton id={entry.id} name={entry.name} lit={lit.has(entry.id)} />
            <span className={classes("scripture-text", css.nameText)}>{entry.name}</span>
          </li>
        ))}
      </ul>
      <Link to="/pray?tab=names" className={css.edit}>
        {names.length > SHOWN ? `All ${names.length} names` : "Edit the list"}
      </Link>
    </Card>
  );
}
