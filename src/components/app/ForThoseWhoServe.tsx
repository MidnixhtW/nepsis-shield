import { Link } from "react-router";
import { ChevronRight } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { classes } from "@/lib/classes";
import css from "./ForThoseWhoServe.module.css";

// Learn > For those who serve: the support the app adds for people who keep watch over others for a living.
const links = [
  { to: "/field-manual", label: "Life and service guide", hint: "Stress, grief, duty and travel, role by role" },
  { to: "/saints", label: "Saints", hint: "Warrior saints and patrons of those who serve" },
  { to: "/pray?tab=services&service=fallen-warriors", label: "Canon for the Fallen in Battle", hint: "The Church's prayer for those who gave their lives" },
  { to: "/settings#role", label: "Choose your service role", hint: "Show this support first across the app" },
];

export function ForThoseWhoServe() {
  return (
    <Card className={css.card}>
      <h2 className={css.title}>For those who keep watch over others</h2>
      <p className={css.intro}>
        Every Christian keeps watch over something. Some do it for a living: military, police, fire, EMS, dispatch, corrections and chaplains. St Michael the Archangel, the app's patron, stands with them. These pages add prayers and guidance for that work.
      </p>
      <ul className={css.list}>
        {links.map(({ to, label, hint }) => (
          <li key={to}>
            <Link
              to={to}
              className={classes("tap", css.link)}
            >
              <span className={css.text}>
                <span className={css.label}>{label}</span>
                <span className={css.hint}>{hint}</span>
              </span>
              <ChevronRight className={css.chevron} />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
