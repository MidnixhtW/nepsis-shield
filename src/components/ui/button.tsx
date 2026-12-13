import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const variants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent text-sm font-semibold " +
    "transition-colors [transition-duration:120ms] ease-brand motion-reduce:transition-none " +
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[1.125rem] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // The one thing to do on a screen. Red, because in the book red marks rubrics and the one action.
        default: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        // Everything else a person can do.
        outline: "border-input bg-transparent text-foreground hover:bg-hover active:bg-hover/70",
        secondary: "bg-secondary text-secondary-foreground hover:bg-hover",
        ghost: "text-foreground hover:bg-hover active:bg-hover/70",
        // Never filled at rest, so it cannot be mistaken for the primary action.
        destructive:
          "border-destructive bg-transparent text-destructive hover:bg-destructive hover:text-destructive-foreground",
        // Ink with an underline, never red: red is kept for rubrics and the one action. It sits inside a sentence,
        // so it takes no height or padding of its own unless a size is asked for.
        link: "min-h-0 border-0 text-foreground underline decoration-border underline-offset-[3px] hover:decoration-foreground",
      },
      size: {
        default: "h-11 px-4",
        sm: "h-9 px-3 touch:h-11",
        lg: "h-12 px-6 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonVariantProps = VariantProps<typeof variants>;

/** 44px tall everywhere, except the link variant, which is size-neutral unless a size is given. */
function buttonVariants({ variant, size, className }: ButtonVariantProps & { className?: string } = {}) {
  const resolvedSize = size === undefined && variant === "link" ? null : size;
  return cn(variants({ variant, size: resolvedSize }), className);
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariantProps {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={buttonVariants({ variant, size, className })}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
