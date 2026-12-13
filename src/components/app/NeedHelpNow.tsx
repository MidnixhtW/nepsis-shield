
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { CrisisResources } from "@/components/app/CrisisResources";
import { GroundResetButton, groundingLine } from "@/components/app/GroundMeNow";
import { useResponderMode } from "@/lib/responderMode";
import { helpItems, rememberHelpChoice, targetPath, type HelpTarget } from "@/lib/shieldTriggers";
import { classes } from "@/lib/classes";
import css from "./NeedHelpNow.module.css";

export function NeedHelpNow({
  onNavigate,
  onChoose,
}: {
  onNavigate?: (to: HelpTarget) => void;
  /** Called after a choice is made, e.g. to close the panel that holds this card. */
  onChoose?: () => void;
}) {
  const navigate = useNavigate();
  const [mode] = useResponderMode();

  return (
    <div className={css.root}>
      <div className={css.header}>
        <h2 className={css.title}>Take sixty seconds</h2>
        <p className={classes("scripture-text", css.lead)}>Breathe, pray, then choose what is happening.</p>
      </div>
      <CrisisResources />
      <GroundResetButton className={css.reset}>Prayer in a hard moment</GroundResetButton>
      <p className={css.roleLine}>{groundingLine(mode)}</p>

      <div className={css.choices}>
        {helpItems.map((item) => {
          return (
            <Button
              key={item.key}
              type="button"
              variant="outline"
              className={css.choice}
              onClick={() => {
                rememberHelpChoice(item);
                if (onNavigate) onNavigate(item.target);
                else navigate(targetPath(item.target));
                onChoose?.();
              }}
            >
              <span className={css.choiceText}>
                <span className={css.choiceLabel}>{item.passion ?? item.label}</span>
                <span className={css.choiceLine}>{item.line}</span>
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
