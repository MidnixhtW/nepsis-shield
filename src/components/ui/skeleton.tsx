import { classes } from "@/lib/classes";
import css from "./skeleton.module.css";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={classes(css.skeleton, className)}
      {...props}
    />
  );
}

export { Skeleton };
