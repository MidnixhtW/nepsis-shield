import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import css from "./button.module.css";

const variants = cva(css.button, {
  variants: {
    variant: {
      default: css.primary,
      outline: css.outline,
      secondary: css.secondary,
      ghost: css.ghost,
      destructive: css.destructive,
      link: css.link,
    },
    size: {
      default: css.sizeDefault,
      sm: css.sizeSm,
      lg: css.sizeLg,
      icon: css.sizeIcon,
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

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
