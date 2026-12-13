import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ReadAloudBar } from "@/components/app/ReadAloudBar";
import { PolicyLinks } from "@/components/app/PolicyLinks";
import css from "./PageContainer.module.css";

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
  return (
    <main
      className={cn(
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
