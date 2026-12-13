import * as React from "react";

import { classes } from "@/lib/classes";
import css from "./badge.module.css";

// A small ruled label (a feast rank, a fasting rule, a count). No pill, no capitals.
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | null;
}

function Badge({ className, variant, ...props }: BadgeProps) {
  const plain = variant === "secondary" || variant === "outline";
  return <div className={classes(css.badge, !plain && css.default, className)} {...props} />;
}

export { Badge };
