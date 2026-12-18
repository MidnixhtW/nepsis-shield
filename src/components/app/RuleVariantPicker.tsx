import { classes } from "@/lib/classes";
import { ruleVariants, type VigilanceNeed } from "@/lib/ruleOfVigilance";
import { radioGroupKeyDown, radioTabIndex } from "@/lib/radioGroupKeys";
import css from "./RuleVariantPicker.module.css";

// Lets someone pick which version of their rule to keep, e.g. "Daily examination" or "Preparing for confession".
export function RuleVariantPicker({
  need,
  value,
  onChange,
  className,
}: {
  need: VigilanceNeed;
  value?: string;
  onChange: (variant: string) => void;
  className?: string;
}) {
  const variants = ruleVariants[need];
  const active = variants.find((variant) => variant.id === value)?.id ?? variants[0].id;

  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group).
    <div role="radiogroup" aria-label="Version of this rule" className={classes(css.picker, className)} onKeyDown={radioGroupKeyDown}>
      {variants.map((variant, index) => {
        const selected = variant.id === active;
        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={radioTabIndex(selected, index, true)}
            onClick={() => onChange(variant.id)}
            className={css.option}
            data-selected={selected || undefined}
          >
            <span className={css.label}>{variant.label}</span>
            <span className={css.description}>{variant.description}</span>
          </button>
        );
      })}
    </div>
  );
}
