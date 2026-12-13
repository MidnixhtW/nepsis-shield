import { Check } from "@/components/icons";
import { toast } from "sonner";
import { useSettings } from "@/hooks/useSettings";
import { choiceHaptic } from "@/lib/haptics";
import { classes } from "@/lib/classes";
import css from "./TraditionPicker.module.css";
import { getTradition, markTraditionChosen, traditionChosen, traditionPatch, TRADITION_OPTIONS, type Tradition } from "@/lib/tradition";

// "How do you pray?" One answer sets the jurisdiction, the Western Rite switch and the calendar for Melkite and
// Byzantine Catholic parishes, so labels, fasting wording and church links follow it.
// Until the person answers, nothing is checked: a Melkite should not open the question with "Orthodox" already chosen.
// `quiet` skips the toast in the setup screens, where it would cover the Continue button.
export function TraditionPicker({ onChosen, quiet = false }: { onChosen?: (tradition: Tradition) => void; quiet?: boolean }) {
  const { settings, updateSettings } = useSettings();
  const current = traditionChosen(settings) ? getTradition(settings) : null;
  return (
    <div role="radiogroup" aria-label="How do you pray?" className={css.list}>
      {TRADITION_OPTIONS.map((option) => {
        const selected = current === option.id;
        return (
          <div key={option.id}>
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                choiceHaptic();
                updateSettings(traditionPatch(option.id, settings));
                markTraditionChosen();
                if (!selected && !quiet) toast(`Set to ${option.title}`, { description: "You can change this anytime in Settings." });
                onChosen?.(option.id);
              }}
              className={css.option}
            >
              <span className={css.optionText}>
                <span className={classes(css.title, selected && css.titleSelected)}>{option.title}</span>
                <span className={css.description}>{option.description}</span>
              </span>
              <Check aria-hidden className={classes(css.check, selected && css.checkSelected)} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/** Asked once on Today, until the person answers or sets their church in Settings. */
export function TraditionPrompt({ onAnswered }: { onAnswered: () => void }) {
  return (
    <section aria-labelledby="tradition-title" className={css.prompt}>
      <h2 id="tradition-title" className={css.promptTitle}>How do you pray?</h2>
      <p className={css.promptLead}>The prayers, fasting notes and church links follow your answer. You can change it in Settings.</p>
      <div className={css.promptBody}>
        <TraditionPicker onChosen={onAnswered} />
      </div>
    </section>
  );
}
