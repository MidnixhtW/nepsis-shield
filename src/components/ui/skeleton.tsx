import { cn } from "@/lib/utils";
import css from "./skeleton.module.css";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(css.skeleton, className)}
      {...props}
    />
  );
}

export { Skeleton };
