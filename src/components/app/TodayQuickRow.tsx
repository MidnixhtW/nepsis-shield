import { Link } from "react-router";
import { GoldIcon, type GoldIconName } from "@/components/app/GoldIcon";
import { openHelpPanel } from "@/lib/appEvents";
import css from "./TodayQuickRow.module.css";

type Item = { label: string; icon: GoldIconName; to?: string };

// Four framed square buttons under the featured cards, for the places someone opens most from Today. Favorites and
// Recent open their shelves on Me, My rule opens the rule, and Help now opens the same panel as Help in the header.
const ITEMS: Item[] = [
  { label: "Favorites", icon: "star", to: "/me?view=favorites" },
  { label: "My rule", icon: "calendar", to: "/me?tab=rule" },
  { label: "Recent", icon: "clock", to: "/me?view=recent" },
  { label: "Help now", icon: "candle" },
];

export function TodayQuickRow() {
  return (
    <nav aria-label="Quick links" className={css.nav}>
      <ul className={css.row}>
        {ITEMS.map(({ label, icon, to }) => (
          <li key={label} className={css.item}>
            {to ? (
              <Link to={to} className={css.button}>
                <GoldIcon name={icon} className={css.icon} />
                <span className={css.label}>{label}</span>
              </Link>
            ) : (
              <button type="button" onClick={openHelpPanel} aria-haspopup="dialog" className={css.button}>
                <GoldIcon name={icon} className={css.icon} />
                <span className={css.label}>{label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
