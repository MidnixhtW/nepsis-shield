import { createContext, useContext, type ReactNode } from "react";
import { classes } from "@/lib/classes";
import { ReadAloudBar } from "@/components/app/ReadAloudBar";
import { PolicyLinks } from "@/components/app/PolicyLinks";
import css from "./PageContainer.module.css";

/** True inside RouteShell, which already draws the page margins, the main landmark and the read-aloud bar. */
export const InShell = createContext(false);

const widths = {
  compact: css.compact,
  default: css.default,
  wide: css.wide,
} as const;

export function PageContainer({
  children,
  className,
  width = "default",
}: {
  children: ReactNode;
  className?: string;
  width?: keyof typeof widths;
}) {
  const inShell = useContext(InShell);
  if (inShell) {
    return (
      <div className={classes(css.inShell, widths[width], className)}>
        {children}
        <PolicyLinks className={css.policies} />
      </div>
    );
  }
  return (
    <main
      className={classes(
        "app-page",
        css.page,
        widths[width],
        className,
      )}
    >
      {children}
      <PolicyLinks className={css.policies} />
      {/* Pages outside the main tabs still show the read-aloud player while something is playing. */}
      <div className={css.player}>
        <ReadAloudBar className={css.playerBar} />
      </div>
    </main>
  );
}
