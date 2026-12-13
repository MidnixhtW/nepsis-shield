import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// A small ruled label (a feast rank, a fasting rule, a count). No pill, no capitals.
const badgeVariants = cva(
  "inline-flex items-center rounded-sm border border-border px-1.5 py-0.5 text-xs font-medium text-muted-foreground",
  {
    variants: {
      variant: {
        default: "text-foreground",
        secondary: "text-muted-foreground",
        destructive: "border-destructive text-destructive",
        outline: "text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

// Callers written for the old pill still pass rounded-full, a tinted fill and wide padding; the badge keeps its own
// shape whatever they pass. A text colour given by the caller is kept, except ones meant for a filled pill.
const SHAPE = "rounded-sm bg-transparent px-1.5 py-0.5 shadow-none";

function withoutPillText(className?: string) {
  return className?.split(/\s+/).filter((name) => !/^text-(primary|secondary|accent|destructive|card|popover)-foreground$/.test(name)).join(" ");
}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), withoutPillText(className), SHAPE)} {...props} />;
}

export { Badge, badgeVariants };
