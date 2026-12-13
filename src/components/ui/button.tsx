import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { classes } from "@/lib/classes";
import css from "./button.module.css";

const variantClass = {
  default: css.primary,
  outline: css.outline,
  secondary: css.secondary,
  ghost: css.ghost,
  destructive: css.destructive,
  link: css.link,
};

const sizeClass = {
  default: css.sizeDefault,
  sm: css.sizeSm,
  lg: css.sizeLg,
  icon: css.sizeIcon,
};

type ButtonVariantProps = {
  variant?: keyof typeof variantClass | null;
  size?: keyof typeof sizeClass | null;
};

/** 44px tall everywhere, except the link variant, which is size-neutral unless a size is given. */
function buttonVariants({ variant, size, className }: ButtonVariantProps & { className?: string } = {}) {
  const resolvedVariant = variant ?? "default";
  const resolvedSize = size === undefined ? (resolvedVariant === "link" ? null : "default") : size;
  return classes(css.button, variantClass[resolvedVariant], resolvedSize && sizeClass[resolvedSize], className);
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
