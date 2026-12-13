import * as React from "react";

import { cn } from "@/lib/utils";

// Reading content sits on the open page, set off by one rule above it, like a section in a printed book. Only a
// `surface` card (something you operate) keeps a box. Never put a surface inside a surface.
const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { surface?: boolean }>(
  ({ className, surface = false, ...props }, ref) => (
    <div
      ref={ref}
      data-section={surface ? undefined : ""}
      className={cn(
        surface
          ? "rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-5"
          : "border-t border-border pt-5 text-foreground",
        className,
        // Until the class sweep removes them, many callers still pass box styles (rounded-3xl, bg-card, a gradient,
        // a full border). An open section drops them, so it stays a rule above the content and not a box.
        surface ? null : OPEN_SECTION_RESET,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

const OPEN_SECTION_RESET =
  "rounded-none border-0 border-t border-border bg-transparent bg-none shadow-none px-0 sm:px-0 from-transparent via-transparent to-transparent";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    // No p-6: the section supplies its own spacing.
    <div ref={ref} className={cn("flex flex-col gap-1 pb-3", className)} {...props} />
  ),
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    // A section head in Alegreya, not a 24px bold sans.
    <h3 ref={ref} className={cn("font-display text-xl leading-snug", className)} {...props} />
  ),
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    // For data or instructions only, never a tagline.
    <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
  ),
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("pt-0", className)} {...props} />,
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center gap-2 pt-4", className)} {...props} />
  ),
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
