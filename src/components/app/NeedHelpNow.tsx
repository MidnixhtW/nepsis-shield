
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { CrisisResources } from "@/components/app/CrisisResources";
import { GroundResetButton } from "@/components/app/GroundMeNow";
import { helpItems, rememberHelpChoice, targetPath, type HelpTarget } from "@/lib/shieldTriggers";
import { cn } from "@/lib/utils";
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

  return (
    <div className={css.root}>
      <div className={css.header}>
        <h2 className={css.title}>Take sixty seconds</h2>
        <p className={cn("scripture-text", css.lead)}>Breathe, pray, then choose what is happening.</p>
      </div>
      <GroundResetButton className={css.reset}>Start a 60-second reset</GroundResetButton>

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
                <span className={css.choiceLabel}>{item.label}</span>
                <span className={css.choiceLine}>{item.line}</span>
              </span>
            </Button>
          );
        })}
      </div>
      <CrisisResources />
    </div>
  );
}
