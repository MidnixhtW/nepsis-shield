import { Pause, Play, SkipBack, SkipForward, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pauseReadAloud, resumeReadAloud, skipReadAloud, stopReadAloud, useReadAloud } from "@/lib/readAloud";
import { cn } from "@/lib/utils";

// The small player above the tabs while something is being read aloud, so listening goes on as you move around.
export function ReadAloudBar({ className }: { className?: string }) {
  const { title, parts, index, playing } = useReadAloud();
  if (!title) return null;

  return (
    <div
      role="region"
      aria-label="Reading aloud"
      className={cn("flex items-center gap-2 rounded-lg border border-border bg-card py-1.5 pl-3 pr-1.5 shadow-xl", className)}
    >
      <Volume2 aria-hidden className="h-4 w-4 shrink-0 text-accent" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold leading-tight">{title}</p>
        <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
          {playing ? "Reading" : "Paused"}, {index + 1} of {parts.length}
        </p>
      </div>
      {/* Sized for gloves: 56px for each control, 64px for pause and play, 8px apart. */}
      <Button type="button" variant="ghost" size="icon" className="h-14 w-14 shrink-0" aria-label="Back one part" disabled={index === 0} onClick={() => skipReadAloud(-1)}>
        <SkipBack className="h-5 w-5" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className="h-16 w-16 shrink-0" aria-label={playing ? "Pause reading" : "Resume reading"} onClick={playing ? pauseReadAloud : resumeReadAloud}>
        {playing ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
      </Button>
      <Button type="button" variant="ghost" size="icon" className="h-14 w-14 shrink-0" aria-label="Forward one part" disabled={index >= parts.length - 1} onClick={() => skipReadAloud(1)}>
        <SkipForward className="h-5 w-5" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className="h-14 w-14 shrink-0" aria-label="Stop reading" onClick={stopReadAloud}>
        <X className="h-5 w-5" />
      </Button>
    </div>
  );
}
