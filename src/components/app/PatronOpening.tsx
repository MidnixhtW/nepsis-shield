import { useEffect, useState } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { tileArt } from "@/components/app/SectionLauncher";
import { getPatronSaint, PATRON_SAINT_CHANGED_EVENT } from "@/lib/patronSaint";
import type { PatronSaint } from "@/lib/nameDay";
import { classes } from "@/lib/classes";
import { patronArt } from "@/lib/patronArt";
import css from "./PatronOpening.module.css";

// The top of Me: the saint whose name you bear, the way a prayer corner keeps a patron's icon. Before one is chosen,
// a single line pointing to where to choose.
export function PatronOpening() {
  const [patron, setPatron] = useState<PatronSaint | null>(() => getPatronSaint() ?? null);
  useEffect(() => {
    const refresh = () => setPatron(getPatronSaint() ?? null);
    window.addEventListener(PATRON_SAINT_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(PATRON_SAINT_CHANGED_EVENT, refresh);
  }, []);

  if (!patron) {
    return (
      <div className={css.invite}>
        <p className="scripture-text">Glory to God for all things.</p>
        <p>
          <Link to="/settings" className={css.inviteLink}>
            Choose a patron saint.
          </Link>
        </p>
      </div>
    );
  }

  const art = patronArt(patron.name);
  const feast = format(new Date(2024, patron.month - 1, patron.day), "MMMM d");
  return (
    <div className={css.patron}>
      {art ? <img src={tileArt(art)} alt="" className={classes("icon-panel", css.icon)} /> : null}
      <div className={css.text}>
        <p className={classes("scripture-text", css.name)}>Under the protection of {patron.name}</p>
        <p className={classes("meta-label", css.nameDay)}>Name day {feast}</p>
      </div>
    </div>
  );
}
