import { Link } from "react-router";
import { classes } from "@/lib/classes";
import css from "./PolicyLinks.module.css";

/** One quiet link to the privacy policy at the foot of app pages and Me. The policy links on to the terms. */
export function PolicyLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="Policies" className={classes(css.nav, className)}>
      <Link to="/privacy-policy" className={css.link}>
        Privacy and what is stored
      </Link>
    </nav>
  );
}
