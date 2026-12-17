import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronLeft } from "@/components/icons";
import { classes } from "@/lib/classes";
import css from "./PageHead.module.css";

/**
 * The one header for every page below a hub: an optional link up to the parent place, then the page's name with its
 * few actions on the same line. No eyebrow or subtitle: facts belong in the page body. Hubs leave out `parent`.
 */
export function PageHead({
  title,
  actions,
  parent,
  back,
  className,
}: {
  /** A plain name: "Settings", not "Shape your daily rhythm". */
  title: string;
  /** Up to three quiet buttons (outline or ghost, size "sm" or "icon"). The favorite star goes here. */
  actions?: ReactNode;
  /** The place this page sits under, shown as a small link above the title ("Learn", "Me"). */
  parent?: { to: string; label: string };
  /** An optional back button, rendered before the title. Prefer `parent`. */
  back?: ReactNode;
  className?: string;
}) {
  return (
    <header className={classes(css.head, className)}>
      {parent ? (
        <nav aria-label="Breadcrumb" className={css.crumbs}>
          <Link to={parent.to} className={css.parent}>
            <ChevronLeft aria-hidden className={css.parentIcon} />
            {parent.label}
          </Link>
        </nav>
      ) : null}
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
