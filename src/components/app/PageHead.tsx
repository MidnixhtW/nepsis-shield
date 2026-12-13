import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A page opens like a chapter in a service book: the page's name and its few actions on the same line. Size and
 * space carry the title; there is no rule above it.
 * There is deliberately no prop for a label above the title or a line under it. Put facts in the page body,
 * next to what they describe.
 */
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
    <header className={cn("mb-6 pt-1 sm:mb-8", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-end gap-2">
          {back}
          <h1
            id="page-title"
            tabIndex={-1}
            className="min-w-0 text-balance font-display text-3xl leading-[1.1] [overflow-wrap:anywhere] focus:outline-none"
          >
            {title}
          </h1>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
