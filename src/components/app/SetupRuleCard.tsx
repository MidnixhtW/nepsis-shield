import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ONBOARDING_KEY, START_TUTORIAL_EVENT } from "@/components/app/QuickStartDialog";
import { getStoredItem } from "@/lib/deviceStorage";
import css from "./SetupRuleCard.module.css";

const HIDDEN_KEY = "onboarding:setup-card-hidden";

function hiddenThisVisit() {
  try {
    return window.sessionStorage.getItem(HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function isRuleSetUp() {
  return Boolean(getStoredItem<boolean>(ONBOARDING_KEY));
}

// For someone who chose "Look around first": an inline invitation on Today, in the place the prayer plan will live.
// It sits in the page flow, so it never covers other cards, and "Not now" hides it until the next visit.
export function SetupRuleCard() {
  const [hidden, setHidden] = useState(hiddenThisVisit);
  if (hidden || isRuleSetUp()) return null;

  function hide() {
    try {
      window.sessionStorage.setItem(HIDDEN_KEY, "1");
    } catch {
      // Without session storage the card simply hides until the page reloads.
    }
    setHidden(true);
  }

  return (
    <Card className={css.card} role="region" aria-label="Set up your daily rule">
      <div className={css.body}>
        <p className={css.title}>Set up your daily rule</p>
        <p className={css.text}>Three short questions shape a small rule of prayer you can keep.</p>
      </div>
      <div className={css.actions}>
        <Button type="button" variant="ghost" size="sm" onClick={hide}>
          Not now
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => window.dispatchEvent(new Event(START_TUTORIAL_EVENT))}>
          Set up
        </Button>
      </div>
    </Card>
  );
}
