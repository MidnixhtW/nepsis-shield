import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import css from "./EmptyState.module.css";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  /** Optional; empty states read as plain text, so new callers should leave it out. */
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className={css.card}>
      <h3 className={css.title}>
        {icon ? (
          <span aria-hidden className={css.icon}>
            {icon}
          </span>
        ) : null}
        {title}
      </h3>
      <p className={css.description}>{description}</p>
      {action ? <div className={css.action}>{action}</div> : null}
    </Card>
  );
}
