import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import css from "./ReminderOffer.module.css";

const DISMISSED_KEY = "inquirer-offer:dismissed";

// For someone still looking into the Church: a short way to "Becoming Orthodox", which otherwise sits under Learn.
// Shown until it is opened or put away. Eastern Catholics never see it (Today leaves it out for them).
export function InquirerOffer() {
  const [show, setShow] = useState(() => !getStoredItem<boolean>(DISMISSED_KEY));
  if (!show) return null;

  function putAway() {
    setStoredItem(DISMISSED_KEY, true);
    setShow(false);
  }

  return (
    <Card className={css.card} role="region" aria-label="New to Orthodoxy">
      <div>
        <p className={css.title}>New to Orthodoxy?</p>
        <p className={css.text}>What to expect at a first visit, and the road from inquirer to baptism.</p>
      </div>
      <div className={css.actions}>
        <Button type="button" variant="ghost" size="sm" onClick={putAway}>
          No thanks
        </Button>
        <Button asChild size="sm">
          <Link to="/learn?tab=welcome" onClick={putAway}>
            Start here
          </Link>
        </Button>
      </div>
    </Card>
  );
}
