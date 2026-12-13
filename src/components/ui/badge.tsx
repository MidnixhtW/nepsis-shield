import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import css from "./badge.module.css";

// A small ruled label (a feast rank, a fasting rule, a count). No pill, no capitals.
const badgeVariants = cva(css.badge, {
  variants: {
    variant: {
      default: css.default,
      secondary: "",
      outline: "",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge };
