import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Placeholder lines shaped like the text that will replace them: square ends, a shorter last line. */
export function TextSkeleton({ lines = 3, heading = false, className }: { lines?: number; heading?: boolean; className?: string }) {
  const widths = ["w-full", "w-11/12", "w-10/12", "w-9/12"];
  return (
    <div aria-hidden className={cn("grid gap-2", className)}>
      {heading ? <Skeleton className="mb-1 h-5 w-2/3 rounded-sm border-0" /> : null}
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={cn("h-4 rounded-sm border-0", index === lines - 1 && lines > 1 ? "w-7/12" : widths[index % widths.length])}
        />
      ))}
    </div>
  );
}
