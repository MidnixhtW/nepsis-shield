import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { getParish } from "@/lib/parish";
import { getStoredRuleOfVigilance, ruleNeeds } from "@/lib/ruleOfVigilance";
import css from "./ReminderOffer.module.css";

export const FIRST_VISIT_OFFER_KEY = "first-visit-offer:v1";
const JOURNEY_KEY = "journey:becoming-orthodox:v1";
const STILL_LOOKING = ["curious", "visit", "inquirer"];

type OfferRecord = { weekend: string; dismissed: boolean };

/** The Saturday of the weekend between Saturday noon and Sunday noon, as "2026-12-19"; null on other days. */
export function firstVisitWeekend(now: Date): string | null {
  const day = now.getDay();
  const hour = now.getHours();
  if (!((day === 6 && hour >= 12) || (day === 0 && hour < 12))) return null;
  const saturday = new Date(now);
  if (day === 0) saturday.setDate(saturday.getDate() - 1);
  return `${saturday.getFullYear()}-${String(saturday.getMonth() + 1).padStart(2, "0")}-${String(saturday.getDate()).padStart(2, "0")}`;
}

// Someone still finding their way in: a rule set up as "Not sure yet", a place on the road into the Church before
// catechumen, or no parish saved in the app.
function stillLooking() {
  const rule = getStoredRuleOfVigilance();
  if (rule && ruleNeeds(rule).includes("exploring")) return true;
  const journey = getStoredItem<{ stage?: string }>(JOURNEY_KEY);
  if (journey?.stage && STILL_LOOKING.includes(journey.stage)) return true;
  return !getParish();
}

/** Whether Today offers the first-visit guide now: one weekend only, until it is put away. */
export function shouldOfferFirstVisit(now: Date) {
  const weekend = firstVisitWeekend(now);
  if (!weekend || !stillLooking()) return false;
  const record = getStoredItem<OfferRecord>(FIRST_VISIT_OFFER_KEY);
  return !record || (record.weekend === weekend && !record.dismissed);
}

// From Saturday noon to Sunday noon, once: what a first visit to the Divine Liturgy or Vespers is like. Opens the
// "First visit" step of Becoming Orthodox without moving the person's own place on that road.
export function FirstVisitOffer({ now }: { now: Date }) {
  const weekend = firstVisitWeekend(now);
  const [show, setShow] = useState(true);

  // The first weekend it appears is the only one it will appear on.
  useEffect(() => {
    if (weekend && !getStoredItem<OfferRecord>(FIRST_VISIT_OFFER_KEY)) setStoredItem(FIRST_VISIT_OFFER_KEY, { weekend, dismissed: false });
  }, [weekend]);

  if (!show || !weekend) return null;

  function putAway() {
    setStoredItem(FIRST_VISIT_OFFER_KEY, { weekend: weekend!, dismissed: true });
    setShow(false);
  }

  return (
    <Card className={css.card} role="region" aria-label="A first visit to church">
      <div>
        <p className={css.title}>Going to church this weekend?</p>
        <p className={css.text}>What happens at a first visit, and what to say to the priest afterward.</p>
      </div>
      <div className={css.actions}>
        <Button type="button" variant="ghost" size="sm" onClick={putAway}>
          Not now
        </Button>
        <Button asChild size="sm">
          <Link to="/learn?tab=welcome&stage=visit" onClick={putAway}>
            Read the guide
          </Link>
        </Button>
      </div>
    </Card>
  );
}
