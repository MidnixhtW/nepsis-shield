import { Check } from "@/components/icons";
import { useSettings } from "@/hooks/useSettings";
import { classes } from "@/lib/classes";
import { radioGroupKeyDown, radioTabIndex } from "@/lib/radioGroupKeys";
import css from "./TraditionPicker.module.css";
import { getTradition, markTraditionChosen, traditionChosen, traditionPatch, TRADITION_OPTIONS, type Tradition } from "@/lib/tradition";

// "How do you pray?" One answer sets the jurisdiction, the Western Rite switch and the calendar for Melkite and
// Byzantine Catholic parishes, so labels, fasting wording and church links follow it.
// Until the person answers, nothing is checked: a Melkite should not open the question with "Orthodox" already chosen.
// Arrow keys move between the answers without choosing one, since choosing closes the question on Today.
export function TraditionPicker({ onChosen }: { onChosen?: (tradition: Tradition) => void }) {
  const { settings, updateSettings } = useSettings();
  const current = traditionChosen(settings) ? getTradition(settings) : null;
  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group).
    <div role="radiogroup" aria-label="How do you pray?" className={css.list} onKeyDown={(event) => radioGroupKeyDown(event, false)}>
      {TRADITION_OPTIONS.map((option, index) => {
        const selected = current === option.id;
        return (
          <div key={option.id}>
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={radioTabIndex(selected, index, current !== null)}
              onClick={() => {
                markTraditionChosen(option.id);
                updateSettings(traditionPatch(option.id, settings));
                onChosen?.(option.id);
              }}
              className={css.option}
            >
              <span className={css.optionText}>
                <span className={classes(css.title, selected && css.titleSelected)}>{option.title}</span>
                <span className={css.description}>{option.description}</span>
              </span>
              {/* The same round mark as the other setup choices: an empty ring until chosen, so the rows read as choices. */}
              <span aria-hidden className={classes(css.mark, selected && css.markSelected)}>
                <Check className={css.check} />
              </span>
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
