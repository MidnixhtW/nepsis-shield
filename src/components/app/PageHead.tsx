import type { ReactNode } from "react";
import { classes } from "@/lib/classes";
import css from "./PageHead.module.css";

/** The page's name and its few actions on one line. No eyebrow or subtitle: facts belong in the page body. */
export function PageHead({
  title,
  actions,
  back,
  className,
}: {
  /** A plain name: "Settings", not "Shape your daily rhythm". */
  title: string;
  /** Up to three quiet buttons (outline or ghost, size "sm" or "icon"). */
  actions?: ReactNode;
  /** An optional back button, rendered before the title. */
  back?: ReactNode;
  className?: string;
}) {
  return (
    <header className={classes(css.head, className)}>
      <div className={css.bar}>
        <div className={css.lead}>
          {back}
          <h1
            id="page-title"
            tabIndex={-1}
            className={css.title}
          >
            {title}
          </h1>
        </div>
        {actions ? <div className={css.actions}>{actions}</div> : null}
      </div>
    </header>
  );
}
