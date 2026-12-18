import type { ComponentType } from "react";
import { Link } from "react-router";
import { Clock, Star } from "@/components/icons";
import { PrayerRopeIcon, ThreeBarCrossIcon } from "@/components/app/OrthodoxMotifs";
import { openHelpPanel } from "@/lib/appEvents";
import css from "./TodayQuickRow.module.css";

type Item = { label: string; icon: ComponentType<{ className?: string }>; to?: string };

// Four square buttons under the prayer card, for the places someone opens most from Today. Favorites and Recent open
// their shelves on Me, My rule opens the rule, and Help now opens the same panel as Help in the header.
const ITEMS: Item[] = [
  { label: "Favorites", icon: Star, to: "/me?view=favorites" },
  { label: "My rule", icon: PrayerRopeIcon, to: "/me?tab=rule" },
  { label: "Recent", icon: Clock, to: "/me?view=recent" },
  { label: "Help now", icon: ThreeBarCrossIcon },
];

export function TodayQuickRow() {
  return (
    <nav aria-label="Quick links" className={css.nav}>
      <ul className={css.row}>
        {ITEMS.map(({ label, icon: Icon, to }) => (
          <li key={label} className={css.item}>
            {to ? (
              <Link to={to} className={css.button}>
                <Icon className={css.icon} />
                <span className={css.label}>{label}</span>
              </Link>
            ) : (
              <button type="button" onClick={openHelpPanel} aria-haspopup="dialog" className={css.button}>
                <Icon className={css.icon} />
                <span className={css.label}>{label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
