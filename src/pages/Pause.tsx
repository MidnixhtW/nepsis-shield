import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { BreathingRing } from "@/components/app/BreathingRing";
import { PageHead } from "@/components/app/PageHead";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/classes";
import { ListenButton } from "@/components/app/ListenButton";
import { jesus } from "@/content/prayerBookTexts";
import css from "./Pause.module.css";

// "Pray before you scroll": a quiet page that a phone automation the person sets up (Install page) opens before a
// chosen app. One Jesus Prayer, one slow breath, and Continue. It keeps no count and records nothing.
export default function Pause() {
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  // Continue goes away once pressed, so focus moves to the line that takes its place.
  const afterRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (done) afterRef.current?.focus();
  }, [done]);

  function carryOn() {
    // Opened from inside the app, go back where they were. Opened by an automation there is nowhere to go back to,
    // so the page lets them go.
    if (window.history.length > 1 && window.history.state?.idx > 0) navigate(-1);
    else setDone(true);
  }

  return (
    <div className={css.page}>
      <PageHead title="Before you scroll" className={css.head} />
      <div className={css.body}>
        <BreathingRing />
        <p className={classes("rubric", css.rubric)}>Say it once, slowly, with the breath.</p>
        <p className={classes("scripture-text", css.prayer)}>{jesus[0]}</p>
        <ListenButton name="The Jesus Prayer" lines={jesus} placement="none" />
        {done ? (
          <div className={css.after} role="status">
            <p ref={afterRef} tabIndex={-1} className={css.afterText}>Go in peace. You can switch back to your app.</p>
            <Button asChild variant="ghost">
              <Link to="/today">Open Today</Link>
            </Button>
          </div>
        ) : (
          <Button type="button" className={css.continue} onClick={carryOn}>
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}
