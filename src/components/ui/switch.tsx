import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";

import { classes } from "@/lib/classes";
import css from "./switch.module.css";

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    className={classes(css.switch, className)}
    {...props}
    ref={ref}
  >
    <SwitchPrimitives.Thumb
      className={css.thumb}
    />
  </SwitchPrimitives.Root>
));
Switch.displayName = SwitchPrimitives.Root.displayName;

export { Switch };
