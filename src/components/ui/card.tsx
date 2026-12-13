import * as React from "react";

import { classes } from "@/lib/classes";
import css from "./card.module.css";

// Reading content sits on the open page, set off by space and type size, not by a rule. Hairlines belong only
// between tappable rows in a list. Only a `surface` card (something you operate) keeps a box.
// Never put a surface inside a surface.
const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { surface?: boolean }>(
  ({ className, surface = false, ...props }, ref) => (
    <div
      ref={ref}
      data-section={surface ? undefined : ""}
      className={classes(
        surface ? css.surface : css.section,
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export { Card };
