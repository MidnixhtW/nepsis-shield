import { useState, type ElementType } from "react";
import { TimerReset } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CrisisResources } from "@/components/app/CrisisResources";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useResponderMode, type ResponderMode } from "@/lib/responderMode";
import { BreathingRing } from "@/components/app/BreathingRing";

const groundingLines: Record<ResponderMode, string> = {
  military: "Mission pause: regain breath, check your buddy, return to lawful next action.",
  law: "Contact pause: lower your voice, widen your scan, choose restraint before speed.",
  fire: "Crew pause: breathe once, check your crew, then take the next safe action.",
  ems: "Clinical pause: scene, gloves, breath, first impression, then the next protocol step.",
  dispatch: "Comms pause: shoulders down, voice slower, location and danger first.",
  custody: "Unit pause: settled face, fewer words, lawful order, least force needed.",
  chaplain: "Presence pause: listen first, speak softly, do not carry the whole sorrow alone.",
  civilian: "Daily pause: breathe, soften your shoulders, pray simply, and take one faithful next step.",
};

const steps = [
  {
    title: "Breathe",
    body: "Inhale for 4, hold for 2, exhale for 6. Repeat three times before deciding anything else.",
  },
  {
    title: "Orient",
    body: "Name five things you see, four sounds you hear, and one safe next action within reach.",
  },
  {
    title: "Pray",
    body: "Lord Jesus Christ, Son of God, have mercy on me. Give me one clear breath and one faithful next step. Amen.",
  },
  {
    title: "Act",
    body: "Do only the next right thing: call for help, check your partner, document, hydrate, or step away if safe.",
  },
];

// The four reset steps. Shown in the reset dialog, and inline during first-time setup.
export function GroundResetPanel({ onExit, inDialog = false }: { onExit: () => void; inDialog?: boolean }) {
  const [stepIndex, setStepIndex] = useState(0);
  const current = steps[stepIndex];
  const last = stepIndex === steps.length - 1;
  // Radix needs its own title and description inside a dialog; inline, plain elements do the same job.
  const Title: ElementType = inDialog ? DialogTitle : "h2";
  const Description: ElementType = inDialog ? DialogDescription : "p";

  return (
    <div className="p-6">
      <Title className="font-display text-2xl leading-tight">{current.title}</Title>
      <p className="mt-1 text-sm text-muted-foreground">
        60-second reset, step {stepIndex + 1} of {steps.length}
      </p>
      <Description className="mt-4 text-sm leading-relaxed text-foreground">
        If you are in immediate danger, follow emergency procedures first. This reset is for regaining calm when you are safe enough to pause.
      </Description>

      <div className="mt-5 text-lg leading-relaxed">
        {stepIndex === 0 ? <BreathingRing /> : null}
        {current.body}
      </div>
      <CrisisResources />

      <div role="group" className="mt-4 grid grid-cols-2 gap-2" aria-label="Four reset steps">
        {steps.map((step, index) => (
          <button
            key={step.title}
            type="button"
            className={cn(
              "flex min-h-11 items-center rounded-lg border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              index === stepIndex ? "border-foreground bg-hover text-foreground" : "border-border text-muted-foreground hover:bg-hover",
            )}
            aria-current={index === stepIndex ? "step" : undefined}
            onClick={() => setStepIndex(index)}
          >
            {index + 1}. {step.title}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <Button type="button" variant="outline" onClick={onExit}>
          Exit reset
        </Button>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" variant="outline" onClick={() => setStepIndex(0)}>
            Restart
          </Button>
          <Button type="button" onClick={() => (last ? onExit() : setStepIndex(stepIndex + 1))}>
            {last ? "Done" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function GroundResetDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg p-0 sm:max-w-[32rem]">
        {/* The content unmounts on close, so every reset starts again at Breathe. */}
        <GroundResetPanel inDialog onExit={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

// One tap straight into the reset, with no card or accordion in the way.
export function GroundResetButton({
  className,
  children,
  defaultOpen = false,
  ...props
}: Omit<ButtonProps, "onClick"> & { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Button type="button" className={className} onClick={() => setOpen(true)} {...props}>
        {children}
      </Button>
      <GroundResetDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

// The reset as a section of its own, with a line for the person's service role and the crisis line under it.
export function GroundMeNow() {
  const [mode] = useResponderMode();

  return (
    <Card id="ground" className="scroll-mt-24 py-5 sm:py-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 break-words">
          <h2 className="font-display text-xl">Ground me now</h2>
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            {groundingLines[mode]}
          </p>
        </div>
        <GroundResetButton className="h-auto self-start whitespace-normal text-left leading-tight lg:shrink-0 lg:self-auto">
          <TimerReset className="h-4 w-4 shrink-0" /> Start 60-second reset
        </GroundResetButton>
      </div>
      <CrisisResources />
    </Card>
  );
}
