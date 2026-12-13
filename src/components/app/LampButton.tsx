import { VigilLampIcon } from "@/components/app/OrthodoxMotifs";
import { toggleLamp } from "@/lib/vigilLamps";
import { softHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import css from "./LampButton.module.css";

// The lamp beside a name. Lit, it glows gold with a slow flicker (still for reduced motion); unlit, it is a quiet outline.
export function LampButton({ id, name, lit, className }: { id: string; name: string; lit: boolean; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={lit}
      aria-label={lit ? `Lamp lit for ${name}` : `Light a lamp for ${name}`}
      title={lit ? "Lit until morning" : "Light a lamp"}
      onClick={() => {
        if (!lit) softHaptic();
        toggleLamp(id);
      }}
      className={cn(
        css.lamp,
        !lit && css.unlit,
        className,
      )}
    >
      <VigilLampIcon aria-hidden className={cn(css.icon, lit && "lamp-lit")} />
    </button>
  );
}
