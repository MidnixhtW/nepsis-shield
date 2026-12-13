import { Link } from "react-router";
import { classes } from "@/lib/classes";
import { OPERATOR_NAME } from "@/lib/publicSite";
import css from "./PolicyLinks.module.css";

const LINKS = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Use" },
  { to: "/cookies", label: "Cookie Policy" },
];

/** The policies and who runs the app, at the foot of every standalone page and on Me. */
export function PolicyLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="Policies" className={classes(css.nav, className)}>
      {LINKS.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className={css.link}
        >
          {link.label}
        </Link>
      ))}
      <span className={css.notice}>© {new Date().getFullYear()} {OPERATOR_NAME}</span>
    </nav>
  );
}
